import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { attachZoomInfoTechnologies } from 'src/logic-functions/utils/attach-zoominfo-technologies';

vi.mock('src/logic-functions/utils/get-zoominfo-access-token-or-throw', () => ({
  getZoomInfoAccessTokenOrThrow: vi.fn(async () => 'token'),
}));

const jsonResponse = (status: number, json: unknown) =>
  new Response(JSON.stringify(json), {
    status,
    headers: { 'Content-Type': 'application/vnd.api+json' },
  });

describe('attachZoomInfoTechnologies', () => {
  beforeEach(() => {
    vi.stubEnv('ZOOMINFO_FETCH_TECHNOLOGIES', 'true');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('adds the technologies of each matched company', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      jsonResponse(200, {
        data: [
          {
            id: '1',
            type: 'Technology',
            attributes: { product: 'Jupyter', vendor: 'Project Jupyter' },
          },
        ],
        meta: { totalResults: 1 },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const results = await attachZoomInfoTechnologies([
      {
        outcome: 'matched',
        matchStatus: 'FULL_MATCH',
        data: { id: 344589814 },
      },
      { outcome: 'not_found', matchStatus: 'NO_MATCH' },
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.zoominfo.com/gtm/data/v1/companies/technologies/enrich',
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toEqual({
      data: { type: 'TechnologyEnrich', attributes: { companyId: 344589814 } },
    });
    expect(results).toEqual([
      {
        outcome: 'matched',
        matchStatus: 'FULL_MATCH',
        data: {
          id: 344589814,
          technologies: [{ product: 'Jupyter', vendor: 'Project Jupyter' }],
        },
      },
      { outcome: 'not_found', matchStatus: 'NO_MATCH' },
    ]);
  });

  it('keeps the company enrichment when the technologies call fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(403, { errors: [] })),
    );
    const results = [
      {
        outcome: 'matched' as const,
        matchStatus: 'FULL_MATCH',
        data: { id: '344589814' },
      },
    ];

    expect(await attachZoomInfoTechnologies(results)).toEqual(results);
  });

  it('does not call ZoomInfo while the setting is off', async () => {
    vi.unstubAllEnvs();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await attachZoomInfoTechnologies([
      { outcome: 'matched', matchStatus: 'FULL_MATCH', data: { id: 1 } },
    ]);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
