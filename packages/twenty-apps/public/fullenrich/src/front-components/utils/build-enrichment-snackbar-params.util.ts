import { type EnqueueSnackbarParams } from 'twenty-sdk/front-component';

import { type EnrichmentRequestResult } from 'src/logic-functions/types/enrichment-request-result.types';

const formatRecordCount = (count: number): string =>
  `${count} ${count === 1 ? 'record' : 'records'}`;

export const buildEnrichmentSnackbarParams = (
  result: EnrichmentRequestResult,
): EnqueueSnackbarParams => {
  if ('error' in result) {
    return {
      message: 'Records enrichment failed',
      variant: 'error',
      detailedMessage: result.error,
    };
  }

  const { queuedCount, skippedCount } = result;
  const skippedMessage = `Skipped ${formatRecordCount(skippedCount)} without a domain or LinkedIn URL`;

  if (queuedCount === 0) {
    return { message: skippedMessage, variant: 'warning' };
  }

  return {
    message: `Enriching ${formatRecordCount(queuedCount)}...`,
    variant: skippedCount > 0 ? 'warning' : 'success',
    ...(skippedCount > 0 && { detailedMessage: skippedMessage }),
  };
};
