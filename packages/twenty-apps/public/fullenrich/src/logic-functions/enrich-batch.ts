import { isNonEmptyString } from '@sniptt/guards';
import { defineLogicFunction } from 'twenty-sdk/define';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_BULK_REQUEST_LIMITER } from 'src/constants/fullenrich-api';
import { ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { fetchTwentyPeople } from 'src/logic-functions/data/fetch-records.util';
import {
  enrichPeople,
  type EnrichPeopleResult,
} from 'src/logic-functions/shared/enrich-people';
import { buildReverseEmailEntry } from 'src/logic-functions/shared/build-enrichment-request';
import { enqueuePacedJobs } from 'src/logic-functions/shared/enqueue-paced-jobs';
import { runOrScheduleRetry } from 'src/logic-functions/shared/run-or-schedule-retry';
import {
  type EnrichBatchJobPayload,
  ENRICHMENT_REQUEST_TYPES,
} from 'src/logic-functions/types/enrich-batch-job.types';
import { logger } from 'src/logic-functions/utils/logger.util';

const handler = async (
  payload: Partial<EnrichBatchJobPayload>,
): Promise<EnrichPeopleResult | { retryScheduled: true }> => {
  const recordIds = payload?.recordIds?.filter(isNonEmptyString) ?? [];
  const requestType = ENRICHMENT_REQUEST_TYPES.find(
    (knownRequestType) => knownRequestType === payload?.requestType,
  );
  const attempt = payload?.attempt ?? 1;

  if (recordIds.length === 0) {
    throw new Error('Enrichment batch job received no record ids.');
  }

  if (!isDefined(requestType)) {
    throw new Error('Enrichment batch job received no known request type.');
  }

  logger.info(
    `Starting ${requestType} for a batch of ${recordIds.length} person(s), attempt ${attempt}.`,
  );

  const people = await fetchTwentyPeople(recordIds);

  // Only on the first attempt: a retry of this batch must not look the same
  // people up again
  if (
    requestType === 'contact-enrichment' &&
    attempt === 1 &&
    people.some((person) => isDefined(buildReverseEmailEntry(person)))
  ) {
    const reverseEmailPayload: EnrichBatchJobPayload = {
      recordIds,
      requestType: 'reverse-email-lookup',
      attempt: 1,
    };

    await enqueuePacedJobs({
      logicFunctionUniversalIdentifier:
        ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
      jobs: [{ payload: reverseEmailPayload }],
      limiter: FULLENRICH_BULK_REQUEST_LIMITER,
    });
  }

  return runOrScheduleRetry({
    run: () => enrichPeople({ people, requestType }),
    payload: { recordIds, requestType, attempt },
    logicFunctionUniversalIdentifier:
      ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  });
};

export default defineLogicFunction({
  universalIdentifier: ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'enrich-batch',
  description:
    'Sends one enqueued batch of people to FullEnrich in a single bulk request',
  timeoutSeconds: 300,
  handler,
});
