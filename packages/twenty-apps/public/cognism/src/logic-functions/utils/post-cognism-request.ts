import { COGNISM_BASE_URL } from 'src/constants/cognism-base-url';
import { extractCognismErrorMessage } from 'src/logic-functions/utils/extract-cognism-error-message';
import {
  getCognismAccessToken,
  resetCognismAccessToken,
} from 'src/logic-functions/utils/get-cognism-access-token';
import { toErrorMessage } from 'src/logic-functions/data/to-error-message';

export type CognismRequestOutcome =
  | { ok: true; httpStatus: number; json: unknown }
  | { ok: false; httpStatus: number; message: string };

const MAX_RETRY_AFTER_SECONDS = 10;

const sleep = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const sendRequest = async ({
  url,
  body,
}: {
  url: string;
  body: Record<string, unknown>;
}): Promise<Response> =>
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await getCognismAccessToken()}`,
    },
    body: JSON.stringify(body),
  });

export const postCognismRequest = async ({
  path,
  views,
  body,
}: {
  path: string;
  views: readonly string[];
  body: Record<string, unknown>;
}): Promise<CognismRequestOutcome> => {
  const url = `${COGNISM_BASE_URL}${path}?view=${views.join(',')}`;

  let response: Response;
  try {
    response = await sendRequest({ url, body });

    // an expired token gets one refresh; a throttled or timed-out query one retry
    if (response.status === 401) {
      resetCognismAccessToken();
      response = await sendRequest({ url, body });
    } else if (response.status === 429 || response.status === 422) {
      const retryAfterSeconds = Number(response.headers?.get('Retry-After'));
      await sleep(
        Math.min(
          Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : 1,
          MAX_RETRY_AFTER_SECONDS,
        ) * 1000,
      );
      response = await sendRequest({ url, body });
    }
  } catch (error) {
    return {
      ok: false,
      httpStatus: 0,
      message: `Cognism request failed: ${toErrorMessage(error)}`,
    };
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return {
      ok: false,
      httpStatus: response.status,
      message: `Cognism returned a non-JSON response (HTTP ${response.status}).`,
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      httpStatus: response.status,
      message: extractCognismErrorMessage({ json, httpStatus: response.status }),
    };
  }

  return { ok: true, httpStatus: response.status, json };
};
