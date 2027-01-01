import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FULLENRICH_API_KEY_VARIABLE } from 'src/constants/application-variables';

const enqueueJobs = vi.fn();
const query = vi.fn();
const mutation = vi.fn();

vi.mock('twenty-sdk/logic-function', () => ({ enqueueJobs }));
vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
    mutation = mutation;
  },
}));

const { default: enrichCompaniesLogicFunction } =
  await import('src/logic-functions/enrich-companies');
const { default: enrichCompanyLogicFunction } =
  await import('src/logic-functions/enrich-company');

const runCompanyJob = () =>
  enrichCompanyLogicFunction.config.handler(
    { companyId: 'company-1', attempt: 1 },
    {} as Parameters<typeof enrichCompanyLogicFunction.config.handler>[1],
  );

const stubFetch = (status: number, body: object) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );

beforeEach(() => {
  process.env[FULLENRICH_API_KEY_VARIABLE] = 'secret-key';
  enqueueJobs.mockReset();
  mutation
    .mockReset()
    .mockResolvedValue({ updateCompany: { id: 'company-1' } });
  query.mockReset().mockResolvedValue({
    companies: {
      edges: [
        {
          node: {
            id: 'company-1',
            name: 'Kept name',
            domainName: { primaryLinkUrl: 'example.com' },
          },
        },
        { node: { id: 'company-2', name: 'Name only' } },
      ],
    },
  });
});

afterEach(() => {
  delete process.env[FULLENRICH_API_KEY_VARIABLE];
  vi.unstubAllGlobals();
});

describe('enrich-companies route', () => {
  it('should enqueue a paced job per company that can be looked up', async () => {
    const result = await enrichCompaniesLogicFunction.config.handler(
      { body: { recordIds: ['company-1', 'company-2'] } },
      {} as Parameters<typeof enrichCompaniesLogicFunction.config.handler>[1],
    );

    expect(result).toEqual({ queuedCount: 1, skippedCount: 1 });
    expect(enqueueJobs).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        jobs: [{ payload: { companyId: 'company-1', attempt: 1 } }],
        limiter: { max: 25, durationMs: 60_000 },
      }),
    );
  });
});

describe('enrich-company job', () => {
  it('should write the match without replacing the existing name', async () => {
    stubFetch(200, { companies: [{ name: 'Example Inc', headcount: 250 }] });

    expect(await runCompanyJob()).toEqual({ status: 'found' });

    const { data } = mutation.mock.calls[0][0].updateCompany.__args;
    expect(data).toMatchObject({ fullEnrichHeadcount: 250 });
    expect(data).not.toHaveProperty('name');
  });

  it('should schedule a retry when rate limited', async () => {
    stubFetch(429, {});

    expect(await runCompanyJob()).toEqual({ retryScheduled: true });
    expect(enqueueJobs).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        jobs: [{ payload: { companyId: 'company-1', attempt: 2 } }],
        delayMs: 120_000,
      }),
    );
    expect(mutation).not.toHaveBeenCalled();
  });
});
