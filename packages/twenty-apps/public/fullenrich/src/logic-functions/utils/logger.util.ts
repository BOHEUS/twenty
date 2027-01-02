import { isDefined } from 'twenty-sdk/utils';

const LOG_PREFIX = '[fullenrich]';

const formatMessage = (message: string, error?: unknown): string => {
  if (!isDefined(error)) {
    return `${LOG_PREFIX} ${message}`;
  }

  return `${LOG_PREFIX} ${message}: ${error instanceof Error ? error.message : String(error)}`;
};

export const logger = {
  info: (message: string) => console.log(formatMessage(message)),
  warn: (message: string) => console.warn(formatMessage(message)),
  error: (message: string, error?: unknown) =>
    console.error(formatMessage(message, error)),
};
