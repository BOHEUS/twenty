import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';

// A rate limit or an outage is worth another attempt; a rejected request is not
// going to succeed on a retry
const isTransientStatus = (status: number): boolean =>
  status === 429 || status >= 500;

export const postToFullEnrich = async ({
  url,
  request,
  apiKey,
}: {
  url: string;
  request: object;
  apiKey: string;
}): Promise<Response> => {
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  } catch (error) {
    throw new FullEnrichUnavailableError(
      `FullEnrich request failed: ${error instanceof Error ? error.message : 'unknown error'}`,
    );
  }

  if (!response.ok) {
    const message = `FullEnrich returned ${response.status}: ${await response.text()}`;

    throw isTransientStatus(response.status)
      ? new FullEnrichUnavailableError(message)
      : new Error(message);
  }

  return response;
};
