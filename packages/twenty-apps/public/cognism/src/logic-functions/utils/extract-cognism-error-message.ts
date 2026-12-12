import { isArray, isNonEmptyString, isObject } from '@sniptt/guards';

// Cognism answers errors with an array of { key, code, msg, ctx }
export const extractCognismErrorMessage = ({
  json,
  httpStatus,
}: {
  json: unknown;
  httpStatus: number;
}): string => {
  const entries = isArray(json) ? json : [json];

  const messages = entries
    .map((entry) =>
      isObject(entry) ? (entry as Record<string, unknown>).msg : undefined,
    )
    .filter(isNonEmptyString);

  if (messages.length > 0) {
    return messages.join('; ');
  }

  if (isObject(json) && isNonEmptyString((json as Record<string, unknown>).message)) {
    return (json as Record<string, unknown>).message as string;
  }

  return `Cognism request failed (HTTP ${httpStatus}).`;
};
