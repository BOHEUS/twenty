import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { DROPCONTACT_LOGIC_FUNCTION_CONSTANTS } from 'src/constants/universal-identifiers';
import { enrichPeopleCore } from 'src/logic-functions/handlers/enrich-people';
import { findPendingPersonIds } from 'src/logic-functions/utils/find-pending-person-ids';
import { type BulkEnrichResult } from 'src/types/bulk-enrich-result';

export const handler = async (payload: {
  requestId?: string;
}): Promise<BulkEnrichResult | { collected: 0 }> => {
  const requestId = payload?.requestId;

  if (!isNonEmptyString(requestId)) {
    return { collected: 0 };
  }

  const client = new CoreApiClient();
  const personIds = await findPendingPersonIds({ client, requestId });

  // Already collected by a run, or not a batch this workspace sent
  if (personIds.length === 0) {
    return { collected: 0 };
  }

  return enrichPeopleCore({ input: { records: personIds }, client });
};

export default defineLogicFunction({
  universalIdentifier:
    DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.collectBatch.universalIdentifier,
  name: 'collect-batch',
  description:
    'Writes a finished Dropcontact batch onto the people still pending on it',
  timeoutSeconds: 300,
  handler,
});
