import { enqueueJobs, type EnqueueJobsInput } from 'twenty-sdk/logic-function';

import { chunk } from 'src/logic-functions/utils/chunk.util';

const MAX_JOBS_PER_ENQUEUE = 200;

export const enqueuePacedJobs = async ({
  logicFunctionUniversalIdentifier,
  payloads,
  limiter,
}: {
  logicFunctionUniversalIdentifier: string;
  payloads: Record<string, unknown>[];
  limiter: NonNullable<EnqueueJobsInput['limiter']>;
}): Promise<void> => {
  const jobs = payloads.map((payload) => ({ payload }));

  for (const jobsChunk of chunk({ items: jobs, size: MAX_JOBS_PER_ENQUEUE })) {
    await enqueueJobs({
      logicFunctionUniversalIdentifier,
      jobs: jobsChunk,
      limiter,
    });
  }

  console.log(`Enqueued ${jobs.length} FullEnrich job(s).`);
};
