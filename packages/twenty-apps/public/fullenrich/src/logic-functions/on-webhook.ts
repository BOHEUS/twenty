import { isNonEmptyString } from '@sniptt/guards';
import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_SIGNATURE_HEADER } from 'src/constants/fullenrich-api';
import {
  SAVE_ENRICHMENT_LIMITER,
  SAVES_PER_JOB,
} from 'src/constants/save-enrichment';
import {
  SAVE_ENRICHMENT_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  WEBHOOK_FUNCTION_PATH,
} from 'src/constants/universal-identifiers';
import { buildEnrichmentSaves } from 'src/logic-functions/data/build-enrichment-saves.util';
import { fetchTwentyCompanies } from 'src/logic-functions/data/fetch-records.util';
import { enqueuePacedJobs } from 'src/logic-functions/shared/enqueue-paced-jobs';
import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';
import { verifyWebhookSignature } from 'src/logic-functions/shared/verify-webhook-signature';
import { type FullEnrichWebhookPayload } from 'src/logic-functions/types/fullenrich.types';
import { type SaveEnrichmentJobPayload } from 'src/logic-functions/types/save-enrichment-job.types';
import { chunk } from 'src/logic-functions/utils/chunk.util';
import { logger } from 'src/logic-functions/utils/logger.util';

type WebhookResult = { queuedSaves: number };

// FullEnrich redelivers a webhook that is not answered with a 2xx status
const rejectWebhook = ({
  error,
  status,
}: {
  error: string;
  status: number;
}): Response => {
  logger.error('Webhook rejected', error);

  return new Response({ error }, { status });
};

const handler = async (
  event: RoutePayload<FullEnrichWebhookPayload>,
): Promise<WebhookResult | Response> => {
  logger.info('Webhook received.');

  const apiKeyResult = getFullEnrichApiKey();

  if (!apiKeyResult.success) {
    return rejectWebhook({ error: apiKeyResult.error, status: 500 });
  }

  const { rawBody } = event;

  if (!isDefined(rawBody)) {
    return rejectWebhook({
      error:
        'Invalid webhook signature: raw request body was not forwarded by the server, cannot verify HMAC',
      status: 500,
    });
  }

  const signatureCheck = verifyWebhookSignature({
    rawBody,
    signatureHeader: event.headers[FULLENRICH_SIGNATURE_HEADER],
    apiKey: apiKeyResult.apiKey,
  });

  if (!signatureCheck.valid) {
    return rejectWebhook({
      error: `Invalid webhook signature: ${signatureCheck.error}`,
      status: 401,
    });
  }

  const body = event.body;

  if (!isDefined(body) || !isDefined(body.data)) {
    return rejectWebhook({
      error: 'Webhook payload carried no enrichment data',
      status: 400,
    });
  }

  logger.info(
    `FullEnrich enrichment ${body.id} arrived with status ${body.status}: ${body.data.length} record(s), ${body.cost?.credits ?? 'unknown'} credit(s) used.`,
  );

  const linkedCompanies = await fetchTwentyCompanies(
    body.data.map(({ custom }) => custom?.companyId).filter(isNonEmptyString),
  );
  const saves = buildEnrichmentSaves({ records: body.data, linkedCompanies });
  const enrichedAt = new Date().toISOString();

  await enqueuePacedJobs({
    logicFunctionUniversalIdentifier:
      SAVE_ENRICHMENT_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
    jobs: chunk({ items: saves, size: SAVES_PER_JOB }).map(
      (savesChunk, index) => {
        const payload: SaveEnrichmentJobPayload = {
          saves: savesChunk,
          enrichedAt,
          attempt: 1,
        };

        // The same delivery gets the same ids, so a repeated one is not saved twice
        return { payload, jobId: `save-${body.id}-${body.status}-${index}` };
      },
    ),
    limiter: SAVE_ENRICHMENT_LIMITER,
  });

  return { queuedSaves: saves.length };
};

export default defineLogicFunction({
  universalIdentifier: '8672b95c-949c-421a-9aa8-085ddea5bb2f',
  name: 'on-webhook',
  description:
    'Verifies FullEnrich enrichment results and enqueues saving them onto Twenty records',
  timeoutSeconds: 60,
  handler,
  httpRouteTriggerSettings: {
    path: WEBHOOK_FUNCTION_PATH,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [FULLENRICH_SIGNATURE_HEADER],
  },
});
