import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FULLENRICH_API_KEY_VARIABLE } from 'src/constants/application-variables';
import { ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

type EnqueueJobsInput = {
  jobs: { payload: { recordIds: string[]; requestType: string } }[];
  limiter?: { max: number; durationMs: number };
};

const enqueueJobs = vi.fn(async (input: EnqueueJobsInput) => ({
  enqueued: true,
  logicFunctionUniversalIdentifier:
    ENRICH_BATCH_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  enqueuedJobsCount: input.jobs.length,
  jobIds: input.jobs.map((_unused, index) => `job-${index}`),
}));

vi.mock('twenty-sdk/logic-function', () => ({ enqueueJobs }));

const { default: enrichLogicFunction } =
  await import('src/logic-functions/enrich');

const callRoute = (recordIds?: string[]) =>
  enrichLogicFunction.config.handler(
    { body: { recordIds } },
    {} as Parameters<typeof enrichLogicFunction.config.handler>[1],
  );

const firstEnqueueInput = (): EnqueueJobsInput => enqueueJobs.mock.calls[0][0];

beforeEach(() => {
  process.env[FULLENRICH_API_KEY_VARIABLE] = 'secret-key';
  process.env.TWENTY_FUNCTIONS_URL = 'https://acme.twenty.com';
  enqueueJobs.mockClear();
});

afterEach(() => {
  delete process.env[FULLENRICH_API_KEY_VARIABLE];
  delete process.env.TWENTY_FUNCTIONS_URL;
});

describe('enrich route', () => {
  it('should enqueue both request types per hundred records, paced', async () => {
    const recordIds = Array.from(
      { length: 250 },
      (_unused, index) => `person-${index}`,
    );

    const result = await callRoute(recordIds);

    expect(enqueueJobs).toHaveBeenCalledOnce();
    const { jobs, limiter } = firstEnqueueInput();
    expect(
      jobs.map(({ payload }) => [
        payload.requestType,
        payload.recordIds.length,
      ]),
    ).toEqual([
      ['contact-enrichment', 100],
      ['reverse-email-lookup', 100],
      ['contact-enrichment', 100],
      ['reverse-email-lookup', 100],
      ['contact-enrichment', 50],
      ['reverse-email-lookup', 50],
    ]);
    expect(limiter).toEqual({ max: 30, durationMs: 60_000 });
    expect(result).toEqual({ queuedCount: 250, skippedCount: 0 });
  });

  it('should stay within the number of jobs accepted per call', async () => {
    await callRoute(
      Array.from({ length: 10_001 }, (_unused, index) => `person-${index}`),
    );

    expect(enqueueJobs.mock.calls.map(([{ jobs }]) => jobs.length)).toEqual([
      200, 2,
    ]);
  });

  it('should drop duplicate record ids before batching', async () => {
    await callRoute(['person-1', 'person-1', 'person-2']);

    expect(firstEnqueueInput().jobs[0].payload.recordIds).toEqual([
      'person-1',
      'person-2',
    ]);
  });

  it('should refuse an empty request without enqueuing', async () => {
    expect(await callRoute([])).toHaveProperty('error');
    expect(await callRoute(undefined)).toHaveProperty('error');
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should answer with the configuration error instead of enqueuing', async () => {
    delete process.env[FULLENRICH_API_KEY_VARIABLE];

    expect(await callRoute(['person-1'])).toHaveProperty(
      'error',
      expect.stringContaining(FULLENRICH_API_KEY_VARIABLE),
    );
    expect(enqueueJobs).not.toHaveBeenCalled();
  });
});
