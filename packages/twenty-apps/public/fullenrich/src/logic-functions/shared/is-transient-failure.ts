import { isDefined } from 'twenty-sdk/utils';

// A rate limit or an outage is worth another attempt; a rejected request is not
// going to succeed on a retry
export const isTransientFailure = (status: number | undefined): boolean =>
  !isDefined(status) || status === 429 || status >= 500;
