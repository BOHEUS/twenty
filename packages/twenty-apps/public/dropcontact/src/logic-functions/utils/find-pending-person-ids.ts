import { isArray, isNonEmptyString } from '@sniptt/guards';
import { type CoreApiClient } from 'twenty-client-sdk/core';

import { DROPCONTACT_BATCH_SIZE } from 'src/constants/dropcontact-batch-size';
import { isRecord } from 'src/utils/is-record';

export const findPendingPersonIds = async ({
  client,
  requestId,
}: {
  client: CoreApiClient;
  requestId: string;
}): Promise<string[]> => {
  const result: unknown = await client.query({
    people: {
      __args: {
        filter: {
          dropcontactRequestId: { eq: requestId },
          dropcontactEnrichmentStatus: { eq: 'PENDING' },
        },
        first: DROPCONTACT_BATCH_SIZE,
      },
      edges: { node: { id: true } },
    },
  });

  const edges =
    isRecord(result) && isRecord(result.people) && isArray(result.people.edges)
      ? result.people.edges
      : [];

  return edges.flatMap((edge) =>
    isRecord(edge) && isRecord(edge.node) && isNonEmptyString(edge.node.id)
      ? [edge.node.id]
      : [],
  );
};
