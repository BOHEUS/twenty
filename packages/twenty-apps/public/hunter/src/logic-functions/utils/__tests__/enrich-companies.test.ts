import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chargeCredits } from 'twenty-sdk/billing';

import { HUNTER_COMPANY_DATA_MOCK } from 'src/logic-functions/__mocks__/hunter-company-data.mock';
import {
  jsonResponse,
  stubHunterFetch,
} from 'src/logic-functions/__mocks__/hunter-fetch-stub';
import { enrichCompanies } from 'src/logic-functions/utils/enrich-companies';

vi.mock('twenty-sdk/billing', () => ({
  chargeCredits: vi.fn(async () => undefined),
}));

vi.mock('src/logic-functions/utils/wait-for-hunter-rate-limit', () => ({
  waitForHunterRateLimit: vi.fn(async () => undefined),
}));

describe('enrichCompanies', () => {
  beforeEach(() => {
    vi.stubEnv('HUNTER_API_KEY', 'secret-key');
    vi.stubEnv('HUNTER_CREDIT_COST_DOLLARS', '0.1');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.mocked(chargeCredits).mockClear();
  });

  it('enriches each domain and bills only complete company data', async () => {
    stubHunterFetch(({ url }) => {
      const domain = url.searchParams.get('domain');

      if (domain === 'acme.com') {
        return jsonResponse(200, { data: HUNTER_COMPANY_DATA_MOCK });
      }

      return domain === 'thin.example'
        ? jsonResponse(200, { data: { name: 'Thin' } })
        : jsonResponse(404, { errors: [] });
    });

    const results = await enrichCompanies(
      [
        { domain: 'acme.com' },
        { domain: 'thin.example' },
        { domain: 'unknown.example' },
      ],
      { deadline: Date.now() + 60_000 },
    );

    expect(results.map((result) => result.outcome)).toEqual([
      'matched',
      'matched',
      'not_found',
    ]);
    expect(chargeCredits).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        creditsUsedMicro: 24_000,
        quantity: 1,
        resourceContext: 'hunter/company',
      }),
    );
  });

  it('looks up a company known only by name through its suggested domain', async () => {
    const calls = stubHunterFetch(({ url }) => {
      if (url.pathname === '/v2/domains-suggestion') {
        return jsonResponse(200, {
          data: [{ name: 'Acme', domain: 'acme.com' }],
        });
      }

      return jsonResponse(
        200,
        { data: HUNTER_COMPANY_DATA_MOCK },
        { 'X-Credits-Used': '0.3' },
      );
    });

    const results = await enrichCompanies([{ name: 'Acme' }], {
      deadline: Date.now() + 60_000,
    });

    expect(results.map((result) => result.outcome)).toEqual(['matched']);
    expect(calls[0]?.url.searchParams.get('query')).toBe('Acme');
    expect(calls[1]?.url.searchParams.get('domain')).toBe('acme.com');
    expect(chargeCredits).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ creditsUsedMicro: 36_000, quantity: 1 }),
    );
  });

  it('reports a name with no suggested domain as not found', async () => {
    stubHunterFetch(() => jsonResponse(200, { data: [] }));

    const results = await enrichCompanies([{ name: 'Nobody' }], {
      deadline: Date.now() + 60_000,
    });

    expect(results.map((result) => result.outcome)).toEqual(['not_found']);
    expect(chargeCredits).not.toHaveBeenCalled();
  });
});
