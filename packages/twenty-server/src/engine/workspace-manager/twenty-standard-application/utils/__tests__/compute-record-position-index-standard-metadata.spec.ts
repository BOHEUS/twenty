import { STANDARD_OBJECTS } from 'twenty-shared/metadata';

import { validateAndReturnIndexWhereClause } from 'src/engine/workspace-manager/workspace-migration/utils/validate-index-where-clause.util';
import { computeTwentyStandardApplicationAllFlatEntityMaps } from 'src/engine/workspace-manager/twenty-standard-application/utils/twenty-standard-application-all-flat-entity-maps.constant';

const WORKSPACE_ID = '20202020-1111-4111-8111-111111111111';
const TWENTY_STANDARD_APPLICATION_ID = '20202020-2222-4222-8222-222222222222';
const NOW = '2024-01-01T00:00:00.000Z';

describe('Record position index standard metadata build', () => {
  const { allFlatEntityMaps } =
    computeTwentyStandardApplicationAllFlatEntityMaps({
      now: NOW,
      workspaceId: WORKSPACE_ID,
      twentyStandardApplicationId: TWENTY_STANDARD_APPLICATION_ID,
    });

  it.each([
    'company',
    'note',
    'opportunity',
    'person',
    'task',
    'workflowRun',
  ] as const)('indexes live %s positions', (objectName) => {
    const standardObject = STANDARD_OBJECTS[objectName];

    const indexMetadata =
      allFlatEntityMaps.flatIndexMaps.byUniversalIdentifier[
        standardObject.indexes.positionIndex.universalIdentifier
      ];

    expect(indexMetadata).toMatchObject({
      isUnique: false,
      indexWhereClause: '"deletedAt" IS NULL',
      universalFlatIndexFieldMetadatas: [
        {
          fieldMetadataUniversalIdentifier:
            standardObject.fields.position.universalIdentifier,
        },
      ],
    });
    expect(
      validateAndReturnIndexWhereClause(indexMetadata?.indexWhereClause),
    ).toBe('"deletedAt" IS NULL');
  });
});
