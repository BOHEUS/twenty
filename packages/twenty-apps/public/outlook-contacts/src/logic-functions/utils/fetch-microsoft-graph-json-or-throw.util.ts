import { RetryableLogicFunctionError } from 'twenty-sdk/logic-function';

import { MICROSOFT_GRAPH_PAGE_SIZE } from 'src/constants/outlook-contacts.constant';
import { MicrosoftGraphRequestError } from 'src/logic-functions/types/microsoft-graph-request-error.type';

export const fetchMicrosoftGraphJsonOrThrow = async <TResponse>({
  url,
  accessToken,
}: {
  url: string;
  accessToken: string;
}): Promise<TResponse> => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
      Prefer: `odata.maxpagesize=${MICROSOFT_GRAPH_PAGE_SIZE}`,
    },
  });

  if (response.ok) {
    return (await response.json()) as TResponse;
  }

  const message = `Microsoft Graph request failed with ${response.status}: ${await response.text()}`;

  if (response.status === 429 || response.status >= 500) {
    throw new RetryableLogicFunctionError(message);
  }

  throw new MicrosoftGraphRequestError({ status: response.status, message });
};
