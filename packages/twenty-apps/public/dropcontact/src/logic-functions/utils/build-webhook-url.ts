import { isNonEmptyString } from '@sniptt/guards';

import { DROPCONTACT_LOGIC_FUNCTION_CONSTANTS } from 'src/constants/universal-identifiers';

// Without a public functions URL Dropcontact has nowhere to call back, and
// pending batches are collected by running the enrichment again
export const buildWebhookUrl = (): string | undefined => {
  const functionsUrl = process.env.TWENTY_FUNCTIONS_URL?.trim().replace(
    /\/$/,
    '',
  );

  return isNonEmptyString(functionsUrl)
    ? `${functionsUrl}/s${DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.onWebhook.path}`
    : undefined;
};
