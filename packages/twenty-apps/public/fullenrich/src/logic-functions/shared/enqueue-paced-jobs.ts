import { enqueueJobs, type EnqueueJobsInput } from 'twenty-sdk/logic-function';

import { chunk } from 'src/logic-functions/utils/chunk.util';
import { logger } from 'src/logic-functions/utils/logger.util';

const MAX_JOBS_PER_ENQUEUE = 200;

export const enqueuePacedJobs = async ({
  logicFunctionUniversalIdentifier,
  jobs,
  limiter,
}: {
  logicFunctionUniversalIdentifier: string;
  jobs: NonNullable<EnqueueJobsInput['jobs']>;
  limiter: NonNullable<EnqueueJobsInput['limiter']>;
}): Promise<void> => {
  for (const jobsChunk of chunk({ items: jobs, size: MAX_JOBS_PER_ENQUEUE })) {
    await enqueueJobs({
      logicFunctionUniversalIdentifier,
      jobs: jobsChunk,
      limiter,
    });
  }

  logger.info(`Enqueued ${jobs.length} job(s).`);
};
