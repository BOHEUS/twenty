import { getAppProviderByClassName } from 'test/integration/utils/get-app-provider-by-class-name.util';
import { TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER } from 'twenty-shared/application';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { isDefined } from 'twenty-shared/utils';

import { type BackfillRecordPositionIndexesCommand } from 'src/database/commands/upgrade-version-command/2-67/2-67-workspace-command-1796365434044-backfill-record-position-indexes.command';
import { type WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';
import { type WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

const SCHEMA = getWorkspaceSchemaName(SEED_APPLE_WORKSPACE_ID);

const POSITION_INDEX_UNIVERSAL_IDENTIFIERS = [
  STANDARD_OBJECTS.company,
  STANDARD_OBJECTS.note,
  STANDARD_OBJECTS.opportunity,
  STANDARD_OBJECTS.person,
  STANDARD_OBJECTS.task,
  STANDARD_OBJECTS.workflowRun,
].map(({ indexes }) => indexes.positionIndex.universalIdentifier);

describe('2-67 workspace command - backfill record position indexes (integration)', () => {
  let command: BackfillRecordPositionIndexesCommand;
  let workspaceCacheService: WorkspaceCacheService;
  let workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService;
  let positionIndexNames: string[];
  let taskPositionIndexName: string;

  const runOnWorkspace = (options: { dryRun?: boolean } = {}) =>
    command.runOnWorkspace({
      workspaceId: SEED_APPLE_WORKSPACE_ID,
      options,
      index: 0,
      total: 1,
    });

  const findPositionFlatIndexMetadatas = async () => {
    const { flatIndexMaps } = await workspaceCacheService.getOrRecompute(
      SEED_APPLE_WORKSPACE_ID,
      ['flatIndexMaps'],
    );

    return POSITION_INDEX_UNIVERSAL_IDENTIFIERS.map(
      (universalIdentifier) =>
        flatIndexMaps.byUniversalIdentifier[universalIdentifier],
    ).filter(isDefined);
  };

  const deletePositionIndexes = async () => {
    const result =
      await workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          workspaceId: SEED_APPLE_WORKSPACE_ID,
          isSystemBuild: true,
          applicationUniversalIdentifier:
            TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER,
          allFlatEntityOperationByMetadataName: {
            index: {
              flatEntityToCreate: [],
              flatEntityToDelete: await findPositionFlatIndexMetadatas(),
              flatEntityToUpdate: [],
            },
          },
        },
      );

    expect(result.status).toBe('success');
  };

  const findValidPhysicalIndexDefinitions = async (): Promise<string[]> => {
    const rows: { definition: string }[] = await global.testDataSource.query(
      `SELECT pg_get_indexdef(i.indexrelid) AS definition
         FROM pg_index i
         JOIN pg_class c ON c.oid = i.indexrelid
         JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = $1 AND c.relname = ANY($2) AND i.indisvalid`,
      [SCHEMA, positionIndexNames],
    );

    return rows.map(({ definition }) => definition);
  };

  beforeAll(async () => {
    command = getAppProviderByClassName<BackfillRecordPositionIndexesCommand>(
      'BackfillRecordPositionIndexesCommand',
    );
    workspaceCacheService = getAppProviderByClassName<WorkspaceCacheService>(
      'WorkspaceCacheService',
    );
    workspaceMigrationValidateBuildAndRunService =
      getAppProviderByClassName<WorkspaceMigrationValidateBuildAndRunService>(
        'WorkspaceMigrationValidateBuildAndRunService',
      );

    const positionFlatIndexMetadatas = await findPositionFlatIndexMetadatas();

    positionIndexNames = positionFlatIndexMetadatas.map(({ name }) => name);
    taskPositionIndexName = positionFlatIndexMetadatas.find(
      ({ universalIdentifier }) =>
        universalIdentifier ===
        STANDARD_OBJECTS.task.indexes.positionIndex.universalIdentifier,
    )!.name;

    expect(positionIndexNames).toHaveLength(
      POSITION_INDEX_UNIVERSAL_IDENTIFIERS.length,
    );

    await deletePositionIndexes();
  });

  afterAll(async () => {
    await runOnWorkspace();
  });

  it('leaves the indexes absent on a dry run', async () => {
    await runOnWorkspace({ dryRun: true });

    expect(await findPositionFlatIndexMetadatas()).toHaveLength(0);
    expect(await findValidPhysicalIndexDefinitions()).toHaveLength(0);
  });

  it('creates the partial position indexes once', async () => {
    await runOnWorkspace();
    await runOnWorkspace();

    expect(await findPositionFlatIndexMetadatas()).toHaveLength(
      POSITION_INDEX_UNIVERSAL_IDENTIFIERS.length,
    );

    const definitions = await findValidPhysicalIndexDefinitions();

    expect(definitions).toHaveLength(
      POSITION_INDEX_UNIVERSAL_IDENTIFIERS.length,
    );
    for (const definition of definitions) {
      expect(definition).toMatch(
        /USING btree \("position"\) WHERE \("deletedAt" IS NULL\)$/,
      );
    }
  });

  it('registers metadata for an index built by an earlier interrupted run', async () => {
    await deletePositionIndexes();
    await global.testDataSource.query(
      `CREATE INDEX "${taskPositionIndexName}" ON "${SCHEMA}"."task" ("position") WHERE "deletedAt" IS NULL`,
    );

    await runOnWorkspace();

    expect(await findPositionFlatIndexMetadatas()).toHaveLength(
      POSITION_INDEX_UNIVERSAL_IDENTIFIERS.length,
    );
    expect(await findValidPhysicalIndexDefinitions()).toHaveLength(
      POSITION_INDEX_UNIVERSAL_IDENTIFIERS.length,
    );
  });
});
