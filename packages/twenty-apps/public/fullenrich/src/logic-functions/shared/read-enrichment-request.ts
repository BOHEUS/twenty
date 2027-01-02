import { isNonEmptyString } from '@sniptt/guards';
import { type RoutePayload } from 'twenty-sdk/define';

import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';

export const readEnrichmentRequest = ({
  body,
}: RoutePayload<{ recordIds?: string[] }>):
  | { success: true; recordIds: string[] }
  | { success: false; error: string } => {
  const recordIds = [
    ...new Set(body?.recordIds?.filter(isNonEmptyString) ?? []),
  ];

  if (recordIds.length === 0) {
    return { success: false, error: 'No record ids were given to enrich.' };
  }

  // Checked here so that the user hears about a missing key right away
  const apiKeyResult = getFullEnrichApiKey();

  return apiKeyResult.success ? { success: true, recordIds } : apiKeyResult;
};
