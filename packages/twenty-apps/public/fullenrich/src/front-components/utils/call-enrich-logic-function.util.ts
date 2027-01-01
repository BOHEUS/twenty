import { RestApiClient } from 'twenty-client-sdk/rest';
import { enqueueSnackbar } from 'twenty-sdk/front-component';

import { buildEnrichmentSnackbarParams } from 'src/front-components/utils/build-enrichment-snackbar-params.util';
import { type EnrichmentRequestResult } from 'src/logic-functions/types/enrichment-request-result.types';

export const callEnrichLogicFunction = async ({
  path,
  recordIds,
}: {
  path: string;
  recordIds: string[];
}) => {
  try {
    const client = new RestApiClient();

    const result = await client.post<EnrichmentRequestResult>(`/s${path}`, {
      recordIds,
    });

    await enqueueSnackbar(buildEnrichmentSnackbarParams(result));
  } catch {
    await enqueueSnackbar({
      message: 'Records enrichment failed',
      variant: 'error',
    });
  }
};
