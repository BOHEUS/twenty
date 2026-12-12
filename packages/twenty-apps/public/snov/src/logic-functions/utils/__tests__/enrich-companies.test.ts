import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chargeCredits } from 'twenty-sdk/billing';

import {
  jsonResponse,
  stubSnovFetch,
} from 'src/logic-functions/__mocks__/snov-fetch-stub';
import { enrichCompanies } from 'src/logic-functions/utils/enrich-companies';
import { resetSnovAccessTokenCache } from 'src/logic-functions/utils/get-snov-access-token';

vi.mock('twenty-sdk/billing', () => ({
  chargeCredits: vi.fn(async () => undefined),
}));

vi.mock('src/logic-functions/utils/wait-for-snov-rate-limit', () => ({
  waitForSnovRateLimit: vi.fn(async () => undefined),
}));

vi.mock('src/logic-functions/utils/sleep', () => ({
  sleep: vi.fn(async () => undefined),
}));

describe('enrichCompanies', () => {
  beforeEach(() => {
    resetSnovAccessTokenCache();
    vi.stubEnv('SNOV_CLIENT_ID', 'client-id');
    vi.stubEnv('SNOV_CLIENT_SECRET', 'client-secret');
    vi.stubEnv('SNOV_CREDIT_COST_DOLLARS', '0.1');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.mocked(chargeCredits).mockClear();
  });

  it('runs a domain search per company and bills only the ones found', async () => {
    const calls = stubSnovFetch(({ url, body }) => {
      if (url.endsWith('/v2/domain-search/start')) {
        return jsonResponse(200, {
          data: [],
          meta: {
            task_hash: body === 'domain=acme.com' ? 'hash-acme' : 'hash-x',
          },
        });
      }

      return url.endsWith('/hash-acme')
        ? jsonResponse(200, {
            status: 'completed',
            data: { company_name: 'Acme Corp', industry: 'Manufacturing' },
          })
        : jsonResponse(200, { status: 'completed', data: [] });
    });

    const results = await enrichCompanies(
      [{ domain: 'acme.com' }, { domain: 'unknown.example' }],
      {
        deadline: Date.now() + 60_000,
      },
    );

    expect(
      calls.some((call) =>
        call.url.endsWith('/v2/domain-search/result/hash-acme'),
      ),
    ).toBe(true);
    expect(results).toEqual([
      {
        outcome: 'matched',
        data: { company_name: 'Acme Corp', industry: 'Manufacturing' },
      },
      { outcome: 'not_found' },
    ]);
    expect(chargeCredits).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 1, resourceContext: 'snov/company' }),
    );
  });

  it('finds the domain of a company known only by name before searching it', async () => {
    const calls = stubSnovFetch(({ url }) => {
      if (url.endsWith('/v2/company-domain-by-name/start')) {
        return jsonResponse(200, { data: { task_hash: 'hash-names' } });
      }

      if (url.includes('/v2/company-domain-by-name/result')) {
        return jsonResponse(200, {
          status: 'completed',
          data: [
            { name: 'Acme', result: { domain: 'acme.com' } },
            { name: 'Nobody', result: [] },
          ],
        });
      }

      if (url.endsWith('/v2/domain-search/start')) {
        return jsonResponse(200, { data: { task_hash: 'hash-acme' } });
      }

      return jsonResponse(200, {
        status: 'completed',
        data: { company_name: 'Acme Corp' },
      });
    });

    const results = await enrichCompanies(
      [{ name: 'Acme' }, { name: 'Nobody' }],
      {
        deadline: Date.now() + 60_000,
      },
    );

    const namesCall = calls.find((call) =>
      call.url.endsWith('/v2/company-domain-by-name/start'),
    );
    const searchCall = calls.find((call) =>
      call.url.endsWith('/v2/domain-search/start'),
    );

    expect(namesCall?.body).toBe('names%5B%5D=Acme&names%5B%5D=Nobody');
    expect(searchCall?.body).toBe('domain=acme.com');
    expect(results).toEqual([
      { outcome: 'matched', data: { company_name: 'Acme Corp' } },
      { outcome: 'not_found' },
    ]);
    // One credit for the domain found, one for the domain search
    expect(chargeCredits).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 2 }),
    );
  });
});
