import { afterEach, describe, expect, it, vi } from 'vitest';

import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';
import {
  buildCompanyLookupRequest,
  lookupCompany,
} from 'src/logic-functions/shared/lookup-company';
import { type FetchedTwentyCompany } from 'src/logic-functions/types/twenty.types';

const buildCompany = (
  overrides: Partial<FetchedTwentyCompany> = {},
): FetchedTwentyCompany =>
  ({
    id: 'company-1',
    name: 'Anthropic',
    domainName: {
      primaryLinkLabel: '',
      primaryLinkUrl: 'https://www.anthropic.com',
    },
    linkedinLink: { primaryLinkLabel: '', primaryLinkUrl: '' },
    ...overrides,
  }) as FetchedTwentyCompany;

const stubFetch = (status: number, body: object) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('buildCompanyLookupRequest', () => {
  it('should send the bare domain and the LinkedIn URL', () => {
    expect(
      buildCompanyLookupRequest(
        buildCompany({
          linkedinLink: {
            primaryLinkLabel: '',
            primaryLinkUrl: 'https://www.linkedin.com/company/anthropic',
          },
        }),
      ),
    ).toEqual({
      domain: 'anthropic.com',
      professional_network_url: 'https://www.linkedin.com/company/anthropic',
    });
  });

  it('should skip a company known only by name', () => {
    expect(
      buildCompanyLookupRequest(
        buildCompany({
          domainName: { primaryLinkLabel: '', primaryLinkUrl: '' },
        }),
      ),
    ).toBeUndefined();
  });
});

describe('lookupCompany', () => {
  it('should return the best match', async () => {
    stubFetch(200, { companies: [{ id: 'fe-1', name: 'Anthropic' }] });

    expect(
      await lookupCompany({ company: buildCompany(), apiKey: 'key' }),
    ).toEqual({ status: 'found', company: { id: 'fe-1', name: 'Anthropic' } });
    expect(fetch).toHaveBeenCalledWith(
      'https://app.fullenrich.com/api/v2/company/lookup',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer key' }),
      }),
    );
  });

  it('should report no match on an empty list', async () => {
    stubFetch(200, { companies: [] });

    expect(
      await lookupCompany({ company: buildCompany(), apiKey: 'key' }),
    ).toEqual({ status: 'not_found' });
  });

  it('should report FullEnrich as unavailable when rate limited', async () => {
    stubFetch(429, { code: 'error.rate.limit' });

    await expect(
      lookupCompany({ company: buildCompany(), apiKey: 'key' }),
    ).rejects.toBeInstanceOf(FullEnrichUnavailableError);
  });

  it('should fail permanently when FullEnrich rejects the request', async () => {
    stubFetch(401, { code: 'error.api.key' });

    await expect(
      lookupCompany({ company: buildCompany(), apiKey: 'key' }),
    ).rejects.not.toBeInstanceOf(FullEnrichUnavailableError);
  });
});
