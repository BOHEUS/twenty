import { isArray, isNonEmptyString } from '@sniptt/guards';

import { isRecord } from 'src/utils/is-record';

// The webhook body is an array of events, each carrying the request it settles
export const readWebhookRequestIds = (body: unknown): string[] => {
  const events = isArray(body) ? body : [body];
  const requestIds = events.flatMap((event) => {
    const requestId =
      isRecord(event) && isRecord(event.data)
        ? event.data.request_id
        : undefined;

    return isNonEmptyString(requestId) ? [requestId] : [];
  });

  return [...new Set(requestIds)];
};
