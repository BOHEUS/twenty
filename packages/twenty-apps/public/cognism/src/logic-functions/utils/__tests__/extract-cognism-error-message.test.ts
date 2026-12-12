import { describe, expect, it } from 'vitest';

import { extractCognismErrorMessage } from 'src/logic-functions/utils/extract-cognism-error-message';

describe('extractCognismErrorMessage', () => {
  it('joins the messages of the Cognism error envelope', () => {
    expect(
      extractCognismErrorMessage({
        json: [
          { key: 'a', code: 400, msg: 'email is invalid', ctx: [] },
          { key: 'b', code: 400, msg: 'name is too short', ctx: [] },
        ],
        httpStatus: 400,
      }),
    ).toBe('email is invalid; name is too short');
  });

  it('falls back to a generic message when none is present', () => {
    expect(extractCognismErrorMessage({ json: {}, httpStatus: 503 })).toBe(
      'Cognism request failed (HTTP 503).',
    );
  });
});
