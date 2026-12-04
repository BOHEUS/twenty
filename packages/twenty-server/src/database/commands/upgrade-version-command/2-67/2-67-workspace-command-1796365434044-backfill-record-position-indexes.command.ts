import { InjectDataSource } from '@nestjs/typeorm';
import { Command } from 'nest-commander';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { IndexType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { DataSource } from 'typeorm';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { findFlatEntityByUniversalIdentifier } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-universal-identifier.util';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import { generateFlatIndexMetadataWithNameOrThrow } from 'src/engine/metadata-modules/index-metadata/utils/generate-flat-index.util';
import {
  WorkspaceSchemaManagerException,
  WorkspaceSchemaManagerExceptionCode,
} from 'src/engine/twenty-orm/workspace-schema-manager/exceptions/workspace-schema-manager.exception';
import { WorkspaceSchemaManagerService } from 'src/engine/twenty-orm/workspace-schema-manager/workspace-schema-manager.service';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { TWENTY_STANDARD_APPLICATION } from 'src/engine/workspace-manager/twenty-standard-application/constants/twenty-standard-applications';
import { WorkspaceMigrationBuilderException } from 'src/engine/workspace-manager/workspace-migration/exceptions/workspace-migration-builder-exception';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';
import { getWorkspaceSchemaContextForMigration } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-runner/utils/get-workspace-schema-context-for-migration.util';
import { type UniversalFlatIndexMetadata } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-index-metadata.type';

const POSITION_INDEXED_OBJECTS = [
  STANDARD_OBJECTS.company,
  STANDARD_OBJECTS.note,
  STANDARD_OBJECTS.opportunity,
  STANDARD_OBJECTS.person,
  STANDARD_OBJECTS.task,
  STANDARD_OBJECTS.workflowRun,
] as const;

const POSITION_INDEX_WHERE_CLAUSE = '"deletedAt" IS NULL';

type PositionIndexBuildPlan = {
  universalFlatIndexMetadata: UniversalFlatIndexMetadata;
  tableName: string;
};

@RegisteredWorkspaceCommand('2.67.0', 1796365434044)
@Command({
  name: 'upgrade:2-67:backfill-record-position-indexes',
  description:
    'Create the standard partial position indexes on company, note, opportunity, person, task and workflowRun for existing workspaces. Indexes are created with CONCURRENTLY so writes are not blocked.',
})
export class BackfillRecordPositionIndexesCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    private readonly applicationService: ApplicationService,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService,
    private readonly workspaceSchemaManagerService: WorkspaceSchemaManagerService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({
    workspaceId,
    options,
  }: RunOnWorkspaceArgs): Promise<void> {
    const isDryRun = options.dryRun ?? false;

    const { flatObjectMetadataMaps, flatFieldMetadataMaps, flatIndexMaps } =
      await this.workspaceCacheService.getOrRecompute(workspaceId, [
        'flatObjectMetadataMaps',
        'flatFieldMetadataMaps',
        'flatIndexMaps',
      ]);

    const now = new Date().toISOString();
    const indexBuildPlans: PositionIndexBuildPlan[] = [];

    for (const standardObject of POSITION_INDEXED_OBJECTS) {
      const indexUniversalIdentifier =
        standardObject.indexes.positionIndex.universalIdentifier;

      if (
        isDefined(flatIndexMaps.byUniversalIdentifier[indexUniversalIdentifier])
      ) {
        continue;
      }

      const flatObjectMetadata =
        findFlatEntityByUniversalIdentifier<FlatObjectMetadata>({
          flatEntityMaps: flatObjectMetadataMaps,
          universalIdentifier: standardObject.universalIdentifier,
        });

      const positionFlatFieldMetadata =
        findFlatEntityByUniversalIdentifier<FlatFieldMetadata>({
          flatEntityMaps: flatFieldMetadataMaps,
          universalIdentifier: standardObject.fields.position.universalIdentifier,
        });

      if (
        !isDefined(flatObjectMetadata) ||
        !isDefined(positionFlatFieldMetadata)
      ) {
        this.logger.log(
          `Object ${standardObject.universalIdentifier} or its position field not found for workspace ${workspaceId}, skipping its position index`,
        );
        continue;
      }

      const universalFlatIndexMetadata =
        generateFlatIndexMetadataWithNameOrThrow({
          flatObjectMetadata,
          objectFlatFieldMetadatas: [positionFlatFieldMetadata],
          flatIndex: {
            createdAt: now,
            updatedAt: now,
            universalIdentifier: indexUniversalIdentifier,
            applicationUniversalIdentifier:
              TWENTY_STANDARD_APPLICATION.universalIdentifier,
            objectMetadataUniversalIdentifier:
              flatObjectMetadata.universalIdentifier,
            indexType: IndexType.BTREE,
            indexWhereClause: POSITION_INDEX_WHERE_CLAUSE,
            isCustom: false,
            isUnique: false,
            isSystemSideEffect: true,
            universalFlatIndexFieldMetadatas: [
              {
                createdAt: now,
                updatedAt: now,
                indexMetadataUniversalIdentifier: indexUniversalIdentifier,
                fieldMetadataUniversalIdentifier:
                  positionFlatFieldMetadata.universalIdentifier,
                order: 0,
                subFieldName: null,
              },
            ],
          },
        });

      indexBuildPlans.push({
        universalFlatIndexMetadata,
        tableName: getWorkspaceSchemaContextForMigration({
          workspaceId,
          objectMetadata: flatObjectMetadata,
        }).tableName,
      });
    }

    if (indexBuildPlans.length === 0) {
      return;
    }

    this.logger.log(
      `${isDryRun ? '[DRY RUN] ' : ''}Creating ${indexBuildPlans.length} position index(es) for workspace ${workspaceId}: ${indexBuildPlans
        .map(({ universalFlatIndexMetadata }) => universalFlatIndexMetadata.name)
        .join(', ')}`,
    );

    if (isDryRun) {
      return;
    }

    await this.createIndexesConcurrently({ workspaceId, indexBuildPlans });

    const { twentyStandardFlatApplication } =
      await this.applicationService.findWorkspaceTwentyStandardAndCustomApplicationOrThrow(
        { workspaceId },
      );

    const result =
      await this.workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          shouldDeferActions: false,
          isSystemBuild: true,
          allFlatEntityOperationByMetadataName: {
            index: {
              flatEntityToCreate: indexBuildPlans.map(
                ({ universalFlatIndexMetadata }) => universalFlatIndexMetadata,
              ),
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
          },
          workspaceId,
          applicationUniversalIdentifier:
            twentyStandardFlatApplication.universalIdentifier,
        },
      );

    if (result.status === 'fail') {
      throw new WorkspaceMigrationBuilderException(result);
    }
  }

  private async createIndexesConcurrently({
    workspaceId,
    indexBuildPlans,
  }: {
    workspaceId: string;
    indexBuildPlans: PositionIndexBuildPlan[];
  }): Promise<void> {
    if (this.dataSource.options.type !== 'postgres') {
      throw new WorkspaceSchemaManagerException(
        `Concurrent index builds need a postgres datasource, got ${this.dataSource.options.type}`,
        WorkspaceSchemaManagerExceptionCode.INTERNAL_SERVER_ERROR,
      );
    }

    // A concurrent build on a large table can outlast the core pool's query timeout
    const indexBuildDataSource = await new DataSource({
      ...this.dataSource.options,
      entities: [],
      migrations: [],
      subscribers: [],
      poolSize: 1,
      extra: {
        ...this.dataSource.options.extra,
        query_timeout: undefined,
        statement_timeout: undefined,
      },
    }).initialize();

    try {
      const queryRunner = indexBuildDataSource.createQueryRunner();

      await queryRunner.connect();

      const schemaName = getWorkspaceSchemaName(workspaceId);

      const invalidIndexes: { name: string }[] = await queryRunner.query(
        `SELECT c.relname AS name
         FROM pg_index i
         JOIN pg_class c ON c.oid = i.indexrelid
         JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = $1 AND c.relname = ANY($2) AND NOT i.indisvalid`,
        [
          schemaName,
          indexBuildPlans.map(
            ({ universalFlatIndexMetadata }) => universalFlatIndexMetadata.name,
          ),
        ],
      );

      for (const { name } of invalidIndexes) {
        await this.workspaceSchemaManagerService.indexManager.dropIndex({
          queryRunner,
          schemaName,
          indexName: name,
          concurrently: true,
        });

        this.logger.warn(
          `Dropped invalid index ${name} left by an interrupted build in workspace ${workspaceId}, recreating it`,
        );
      }

      for (const { universalFlatIndexMetadata, tableName } of indexBuildPlans) {
        await this.workspaceSchemaManagerService.indexManager.createIndex({
          queryRunner,
          schemaName,
          tableName,
          index: {
            name: universalFlatIndexMetadata.name,
            columns: ['position'],
            isUnique: false,
            type: IndexType.BTREE,
            where: POSITION_INDEX_WHERE_CLAUSE,
          },
          concurrently: true,
        });
      }
    } finally {
      await indexBuildDataSource.destroy();
    }
  }
}
