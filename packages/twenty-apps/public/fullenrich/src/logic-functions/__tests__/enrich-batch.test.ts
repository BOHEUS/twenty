import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';
import { type EnrichBatchJobPayload } from 'src/logic-functions/types/enrich-batch-job.types';

const enqueueJobs = vi.fn();
const enrichPeople = vi.fn();
const fetchTwentyPeople = vi.fn();

vi.mock('twenty-sdk/logic-function', () => ({ enqueueJobs }));
vi.mock('src/logic-functions/shared/enrich-people', () => ({ enrichPeople }));
vi.mock('src/logic-functions/data/fetch-records.util', () => ({
  fetchTwentyPeople,
}));

const { default: enrichBatchLogicFunction } =
  await import('src/logic-functions/enrich-batch');

const PAYLOAD: EnrichBatchJobPayload = {
  recordIds: ['person-1'],
  requestType: 'reverse-email-lookup',
  attempt: 1,
};

const runJob = (payload: EnrichBatchJobPayload) =>
  enrichBatchLogicFunction.config.handler(
    payload,
    {} as Parameters<typeof enrichBatchLogicFunction.config.handler>[1],
  );

beforeEach(() => {
  enqueueJobs.mockReset();
  enrichPeople.mockReset();
  fetchTwentyPeople.mockReset().mockResolvedValue([]);
});

describe('enrich-batch', () => {
  it('should retry only the failed request once the rate limit has reset', async () => {
    enrichPeople.mockRejectedValue(new FullEnrichUnavailableError('429'));

    expect(await runJob(PAYLOAD)).toEqual({ retryScheduled: true });
    expect(enqueueJobs).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        jobs: [{ payload: { ...PAYLOAD, attempt: 2 } }],
        delayMs: 120_000,
      }),
    );
  });

  it('should give up after the last attempt', async () => {
    enrichPeople.mockRejectedValue(new FullEnrichUnavailableError('429'));

    await expect(runJob({ ...PAYLOAD, attempt: 5 })).rejects.toThrow('429');
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should not retry a request FullEnrich rejected', async () => {
    enrichPeople.mockRejectedValue(new Error('400'));

    await expect(runJob(PAYLOAD)).rejects.toThrow('400');
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should queue a reverse email lookup only when someone needs it', async () => {
    enrichPeople.mockResolvedValue({ submitted: 1 });
    const payload: EnrichBatchJobPayload = {
      ...PAYLOAD,
      requestType: 'contact-enrichment',
    };

    await runJob(payload);
    expect(enqueueJobs).not.toHaveBeenCalled();

    fetchTwentyPeople.mockResolvedValue([
      { id: 'person-1', emails: { primaryEmail: 'john@example.com' } },
    ]);

    await runJob({ ...payload, attempt: 2 });
    expect(enqueueJobs).not.toHaveBeenCalled();

    await runJob(payload);
    expect(enqueueJobs).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ jobs: [{ payload: PAYLOAD }] }),
    );
  });
});
