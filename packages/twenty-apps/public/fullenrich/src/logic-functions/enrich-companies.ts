import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_COMPANY_LOOKUP_LIMITER } from 'src/constants/fullenrich-api';
import {
  ENRICH_COMPANIES_FUNCTION_PATH,
  ENRICH_COMPANY_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { fetchTwentyCompanies } from 'src/logic-functions/data/fetch-records.util';
import { enqueuePacedJobs } from 'src/logic-functions/shared/enqueue-paced-jobs';
import { readEnrichmentRequest } from 'src/logic-functions/shared/read-enrichment-request';
import { buildCompanyLookupRequest } from 'src/logic-functions/shared/lookup-company';
import { rejectEnrichment } from 'src/logic-functions/shared/reject-enrichment';
import { type EnrichCompanyJobPayload } from 'src/logic-functions/types/enrich-company-job.types';
import { type EnrichmentRequestResult } from 'src/logic-functions/types/enrichment-request-result.types';

const handler = async (
  params: RoutePayload<{ recordIds?: string[] }>,
): Promise<EnrichmentRequestResult> => {
  const requestResult = readEnrichmentRequest(params);
  if (!requestResult.success) {
    return rejectEnrichment(requestResult.error);
  }

  const { recordIds } = requestResult;
  const companies = await fetchTwentyCompanies(recordIds);
  const jobs = companies
    .filter((company) => isDefined(buildCompanyLookupRequest(company)))
    .map(({ id }) => {
      const payload: EnrichCompanyJobPayload = { companyId: id, attempt: 1 };

      return { payload };
    });

  await enqueuePacedJobs({
    logicFunctionUniversalIdentifier:
      ENRICH_COMPANY_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
    jobs,
    limiter: FULLENRICH_COMPANY_LOOKUP_LIMITER,
  });

  return {
    queuedCount: jobs.length,
    skippedCount: recordIds.length - jobs.length,
  };
};

export default defineLogicFunction({
  universalIdentifier: '98364f95-b5ea-4988-bbc2-01f9c96a884f',
  name: 'enrich-companies',
  description:
    'Enqueues a FullEnrich lookup for each selected company that has a domain or a LinkedIn URL',
  timeoutSeconds: 60,
  handler,
  httpRouteTriggerSettings: {
    path: ENRICH_COMPANIES_FUNCTION_PATH,
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
