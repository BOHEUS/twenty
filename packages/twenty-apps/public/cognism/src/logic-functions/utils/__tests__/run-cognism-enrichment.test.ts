import { beforeEach, describe, expect, it, vi } from 'vitest';

import { postCognismRequest } from 'src/logic-functions/utils/post-cognism-request';
import { runCognismEnrichment } from 'src/logic-functions/utils/run-cognism-enrichment';
import { type CognismMatchInfo } from 'src/logic-functions/types/cognism-match-info';

vi.mock('src/logic-functions/utils/post-cognism-request', () => ({
  postCognismRequest: vi.fn(),
}));

const postCognismRequestMock = vi.mocked(postCognismRequest);

type Person = { match?: CognismMatchInfo | null; uuid?: string };

const run = (
  requests: { criteria: Record<string, unknown>; minMatchScore?: number }[],
) =>
  runCognismEnrichment<Person>({
    path: '/persons/match',
    views: ['demographics'],
    requests,
  });

describe('runCognismEnrichment', () => {
  beforeEach(() => {
    postCognismRequestMock.mockReset();
  });

  it('calls nothing for an empty request list', async () => {
    expect(await run([])).toEqual([]);
    expect(postCognismRequestMock).not.toHaveBeenCalled();
  });

  it('matches each record on its own call and keeps the request order', async () => {
    postCognismRequestMock
      .mockResolvedValueOnce({
        ok: true,
        httpStatus: 200,
        json: { match: { status: 'MATCHED', score: 92 }, uuid: 'p1' },
      })
      .mockResolvedValueOnce({
        ok: true,
        httpStatus: 200,
        json: { match: { status: 'NO_MATCH' } },
      });

    const results = await run([
      { criteria: { email: 'a@acme.com' } },
      { criteria: { email: 'b@acme.com' } },
    ]);

    expect(postCognismRequestMock).toHaveBeenNthCalledWith(1, {
      path: '/persons/match',
      views: ['demographics'],
      body: { email: 'a@acme.com' },
    });
    expect(results).toEqual([
      {
        outcome: 'matched',
        httpStatus: 200,
        matchScore: 92,
        data: { match: { status: 'MATCHED', score: 92 }, uuid: 'p1' },
      },
      { outcome: 'not_found', httpStatus: 200 },
    ]);
  });

  it('treats a match below the minimum score as not found', async () => {
    postCognismRequestMock.mockResolvedValue({
      ok: true,
      httpStatus: 200,
      json: { match: { status: 'MATCHED', score: 40 }, uuid: 'p1' },
    });

    const results = await run([
      { criteria: { email: 'a@acme.com' }, minMatchScore: 50 },
    ]);

    expect(results).toEqual([{ outcome: 'not_found', httpStatus: 200 }]);
  });

  it('reports a failed call as an error for that record only', async () => {
    postCognismRequestMock
      .mockResolvedValueOnce({
        ok: false,
        httpStatus: 402,
        message: 'Not enough credits',
      })
      .mockResolvedValueOnce({
        ok: true,
        httpStatus: 200,
        json: { match: { status: 'MATCHED' }, uuid: 'p2' },
      });

    const results = await run([
      { criteria: { email: 'a@acme.com' } },
      { criteria: { email: 'b@acme.com' } },
    ]);

    expect(results[0]).toEqual({
      outcome: 'error',
      httpStatus: 402,
      message: 'Not enough credits',
    });
    expect(results[1]).toMatchObject({ outcome: 'matched' });
  });

  it('reports a non-object payload as an error', async () => {
    postCognismRequestMock.mockResolvedValue({
      ok: true,
      httpStatus: 200,
      json: 'unexpected',
    });

    expect(await run([{ criteria: { email: 'a@acme.com' } }])).toEqual([
      {
        outcome: 'error',
        httpStatus: 200,
        message: 'Cognism returned an unexpected match payload (HTTP 200).',
      },
    ]);
  });
});
