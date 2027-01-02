import { enqueueJobs } from 'twenty-sdk/logic-function';

import {
  FULLENRICH_MAX_ATTEMPTS,
  FULLENRICH_RETRY_DELAY_MS,
} from 'src/constants/fullenrich-api';
import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';
import { logger } from 'src/logic-functions/utils/logger.util';

export const runOrScheduleRetry = async <
  TPayload extends { attempt: number },
  TResult,
>({
  run,
  payload,
  logicFunctionUniversalIdentifier,
}: {
  run: () => Promise<TResult>;
  payload: TPayload;
  logicFunctionUniversalIdentifier: string;
}): Promise<TResult | { retryScheduled: true }> => {
  try {
    return await run();
  } catch (error) {
    if (
      !(error instanceof FullEnrichUnavailableError) ||
      payload.attempt >= FULLENRICH_MAX_ATTEMPTS
    ) {
      throw error;
    }

    // The job runner's own retries come seconds apart, too soon for FullEnrich
    await enqueueJobs({
      logicFunctionUniversalIdentifier,
      jobs: [{ payload: { ...payload, attempt: payload.attempt + 1 } }],
      delayMs: FULLENRICH_RETRY_DELAY_MS,
    });

    logger.warn(
      `FullEnrich is unavailable, attempt ${payload.attempt + 1} runs in ${FULLENRICH_RETRY_DELAY_MS / 1000} seconds.`,
    );

    return { retryScheduled: true };
  }
};
