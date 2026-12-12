import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetCognismAccessToken } from 'src/logic-functions/utils/get-cognism-access-token';
import { postCognismRequest } from 'src/logic-functions/utils/post-cognism-request';

const jsonResponse = (
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(headers),
    json: async () => body,
  }) as unknown as Response;

const TOKEN_RESPONSE = jsonResponse({
  access_token: 'token-1',
  expires_in: 1200,
  token_type: 'Bearer',
});

const MATCH_URL =
  'https://api.cognism.com/persons/match?view=demographics,skills';

const request = () =>
  postCognismRequest({
    path: '/persons/match',
    views: ['demographics', 'skills'],
    body: { email: 'jane@acme.com' },
  });

describe('postCognismRequest', () => {
  beforeEach(() => {
    process.env.COGNISM_CLIENT_ID = 'client-id';
    process.env.COGNISM_CLIENT_SECRET = 'client-secret';
    resetCognismAccessToken();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.COGNISM_CLIENT_ID;
    delete process.env.COGNISM_CLIENT_SECRET;
  });

  it('gets a client credentials token, then posts the match with the views', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(TOKEN_RESPONSE)
      .mockResolvedValueOnce(jsonResponse({ match: { status: 'NO_MATCH' } }));
    vi.stubGlobal('fetch', fetchMock);

    const outcome = await request();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://cognism-production.eu.auth0.com/oauth/token',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: 'client-id',
          client_secret: 'client-secret',
          audience: 'https://api.cognism.com',
        }),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(2, MATCH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-1',
      },
      body: JSON.stringify({ email: 'jane@acme.com' }),
    });
    expect(outcome).toEqual({
      ok: true,
      httpStatus: 200,
      json: { match: { status: 'NO_MATCH' } },
    });
  });

  it('reuses the token across requests', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(TOKEN_RESPONSE)
      .mockResolvedValue(jsonResponse({ match: { status: 'NO_MATCH' } }));
    vi.stubGlobal('fetch', fetchMock);

    await request();
    await request();

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('refreshes the token once when Cognism answers 401', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(TOKEN_RESPONSE)
      .mockResolvedValueOnce(jsonResponse([], 401))
      .mockResolvedValueOnce(
        jsonResponse({ access_token: 'token-2', expires_in: 1200 }),
      )
      .mockResolvedValueOnce(jsonResponse({ match: { status: 'MATCHED' } }));
    vi.stubGlobal('fetch', fetchMock);

    const outcome = await request();

    expect(fetchMock).toHaveBeenLastCalledWith(
      MATCH_URL,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer token-2' }),
      }),
    );
    expect(outcome.ok).toBe(true);
  });

  it('retries once after the Retry-After delay on 429', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(TOKEN_RESPONSE)
      .mockResolvedValueOnce(jsonResponse([], 429, { 'Retry-After': '2' }))
      .mockResolvedValueOnce(jsonResponse({ match: { status: 'MATCHED' } }));
    vi.stubGlobal('fetch', fetchMock);

    const pending = request();
    await vi.advanceTimersByTimeAsync(2000);
    const outcome = await pending;
    vi.useRealTimers();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(outcome.ok).toBe(true);
  });

  it('surfaces the messages of the Cognism error envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(TOKEN_RESPONSE)
        .mockResolvedValueOnce(
          jsonResponse(
            [{ key: 'credits', code: 402, msg: 'Not enough credits', ctx: [] }],
            402,
          ),
        ),
    );

    expect(await request()).toEqual({
      ok: false,
      httpStatus: 402,
      message: 'Not enough credits',
    });
  });

  it('reports a network failure without throwing', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(TOKEN_RESPONSE)
        .mockRejectedValueOnce(new Error('socket hang up')),
    );

    expect(await request()).toEqual({
      ok: false,
      httpStatus: 0,
      message: 'Cognism request failed: socket hang up',
    });
  });

  it('fails with a configuration message when the credentials are missing', async () => {
    delete process.env.COGNISM_CLIENT_SECRET;
    vi.stubGlobal('fetch', vi.fn());

    expect(await request()).toMatchObject({
      ok: false,
      message: expect.stringContaining('COGNISM_CLIENT_SECRET'),
    });
  });
});
