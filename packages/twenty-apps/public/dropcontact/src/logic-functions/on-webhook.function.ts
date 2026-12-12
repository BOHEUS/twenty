import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { enqueueJobs } from 'twenty-sdk/logic-function';

import { DROPCONTACT_LOGIC_FUNCTION_CONSTANTS } from 'src/constants/universal-identifiers';
import { readWebhookRequestIds } from 'src/logic-functions/utils/read-webhook-request-ids';

// Dropcontact signs nothing and expects an answer within 5 seconds, so the
// payload is only a trigger: the job refetches the batch with the API key and
// only touches people still pending on it. The job id drops redeliveries.
export const handler = async (
  event: RoutePayload<unknown>,
): Promise<{ enqueuedJobsCount: number }> => {
  const requestIds = readWebhookRequestIds(event.body);

  if (requestIds.length === 0) {
    return { enqueuedJobsCount: 0 };
  }

  const { enqueuedJobsCount } = await enqueueJobs({
    logicFunctionUniversalIdentifier:
      DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.collectBatch.universalIdentifier,
    jobs: requestIds.map((requestId) => ({
      jobId: `dropcontact-batch-${requestId}`,
      payload: { requestId },
    })),
    retryLimit: 3,
    // Gives a run still polling this batch time to mark its people pending
    delayMs: 60_000,
  });

  return { enqueuedJobsCount };
};

export default defineLogicFunction({
  universalIdentifier:
    DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.onWebhook.universalIdentifier,
  name: 'on-webhook',
  description:
    'Receives Dropcontact batch completion callbacks and queues their collection',
  timeoutSeconds: 10,
  handler,
  httpRouteTriggerSettings: {
    path: DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.onWebhook.path,
    httpMethod: 'POST',
    isAuthRequired: false,
  },
});
