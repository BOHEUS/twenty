import { defineLogicFunction } from 'twenty-sdk/define';
import { enqueueJobs, listConnections } from 'twenty-sdk/logic-function';
import { isDefined } from 'twenty-sdk/utils';

import {
  OUTLOOK_CONTACTS_USER_PROVIDER_NAME,
  SYNC_JOB_BATCH_SIZE,
  SYNC_SPREAD_MILLISECONDS,
} from 'src/constants/outlook-contacts.constant';
import {
  OUTLOOK_CONTACTS_SYNC_ALL_CONNECTIONS_UNIVERSAL_IDENTIFIER,
  OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

const SYNC_INTERVAL_MILLISECONDS = 30 * 60 * 1000;

export const outlookContactsSyncAllConnectionsHandler = async (): Promise<{
  success: true;
  enqueuedCount: number;
}> => {
  const connections = await listConnections({
    providerName: OUTLOOK_CONTACTS_USER_PROVIDER_NAME,
  });
  const connectedAccountIds = connections
    .filter(({ authFailedAt }) => !isDefined(authFailedAt))
    .map(({ id }) => id);
  const syncSlot = Math.floor(Date.now() / SYNC_INTERVAL_MILLISECONDS);
  // Every workspace runs this cron at the same minute, so the syncs are spread out.
  const delayMs = Math.floor(Math.random() * SYNC_SPREAD_MILLISECONDS);

  for (
    let batchStart = 0;
    batchStart < connectedAccountIds.length;
    batchStart += SYNC_JOB_BATCH_SIZE
  ) {
    await enqueueJobs({
      logicFunctionUniversalIdentifier:
        OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER,
      jobs: connectedAccountIds
        .slice(batchStart, batchStart + SYNC_JOB_BATCH_SIZE)
        .map((connectedAccountId) => ({
          jobId: `outlook-contacts-sync-${connectedAccountId}-${syncSlot}`,
          payload: { connectedAccountId },
        })),
      delayMs,
    });
  }

  return { success: true, enqueuedCount: connectedAccountIds.length };
};

export default defineLogicFunction({
  universalIdentifier:
    OUTLOOK_CONTACTS_SYNC_ALL_CONNECTIONS_UNIVERSAL_IDENTIFIER,
  name: 'outlook-contacts-sync-all-connections',
  description:
    'Every 30 minutes, queues a contact sync for each connected Microsoft account.',
  timeoutSeconds: 60,
  handler: outlookContactsSyncAllConnectionsHandler,
  cronTriggerSettings: { pattern: '*/30 * * * *' },
});
