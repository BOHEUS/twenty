import { isNonEmptyString } from '@sniptt/guards';
import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';

import {
  FULLENRICH_BULK_REQUEST_LIMITER,
  FULLENRICH_MAX_CONTACTS_PER_REQUEST,
} from 'src/constants/fullenrich-api';
import {
  ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  ENRICH_PEOPLE_FUNCTION_PATH,
} from 'src/constants/universal-identifiers';
import { buildWebhookUrl } from 'src/logic-functions/shared/build-webhook-url';
import { enqueuePacedJobs } from 'src/logic-functions/shared/enqueue-paced-jobs';
import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';
import { rejectEnrichment } from 'src/logic-functions/shared/reject-enrichment';
import {
  type EnrichBatchJobPayload,
  ENRICHMENT_REQUEST_TYPES,
} from 'src/logic-functions/types/enrich-batch-job.types';
import { type EnrichmentRequestResult } from 'src/logic-functions/types/enrichment-request-result.types';
import { chunk } from 'src/logic-functions/utils/chunk.util';

const handler = async (
  params: RoutePayload<{ recordIds?: string[] }>,
): Promise<EnrichmentRequestResult> => {
  const recordIds = [
    ...new Set(params.body?.recordIds?.filter(isNonEmptyString) ?? []),
  ];

  if (recordIds.length === 0) {
    return rejectEnrichment('No record ids were given to enrich.');
  }

  const apiKeyResult = getFullEnrichApiKey();
  if (!apiKeyResult.success) {
    return rejectEnrichment(apiKeyResult.error);
  }

  const webhookUrlResult = buildWebhookUrl();
  if (!webhookUrlResult.success) {
    return rejectEnrichment(webhookUrlResult.error);
  }

  const batches = chunk({
    items: recordIds,
    size: FULLENRICH_MAX_CONTACTS_PER_REQUEST,
  });

  await enqueuePacedJobs({
    logicFunctionUniversalIdentifier:
      ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
    payloads: batches.flatMap((batch) =>
      ENRICHMENT_REQUEST_TYPES.map((requestType): EnrichBatchJobPayload => ({
        recordIds: batch,
        requestType,
        attempt: 1,
      })),
    ),
    limiter: FULLENRICH_BULK_REQUEST_LIMITER,
  });

  return { queuedCount: recordIds.length, skippedCount: 0 };
};

export default defineLogicFunction({
  universalIdentifier: '6b54dcc0-17a1-47c5-a746-dce5158f8c0e',
  name: 'enrich',
  description:
    'Splits the selected people into batches and enqueues their FullEnrich requests as background jobs',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: ENRICH_PEOPLE_FUNCTION_PATH,
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
