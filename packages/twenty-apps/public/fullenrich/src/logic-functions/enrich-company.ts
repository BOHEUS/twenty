import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';
import { isDefined } from 'twenty-sdk/utils';

import { ENRICH_COMPANY_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { buildTwentyCompany } from 'src/logic-functions/data/build-twenty-company.util';
import { fetchTwentyCompany } from 'src/logic-functions/data/fetch-records.util';
import { updateCompanyInTwenty } from 'src/logic-functions/data/update-records.util';
import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';
import { lookupCompany } from 'src/logic-functions/shared/lookup-company';
import { runOrScheduleRetry } from 'src/logic-functions/shared/run-or-schedule-retry';
import { type EnrichCompanyJobPayload } from 'src/logic-functions/types/enrich-company-job.types';
import { logger } from 'src/logic-functions/utils/logger.util';

const handler = async (
  payload: Partial<EnrichCompanyJobPayload>,
): Promise<object> => {
  const companyId = payload?.companyId;
  const attempt = payload?.attempt ?? 1;

  if (!isNonEmptyString(companyId)) {
    throw new Error('Company enrichment job received no company id.');
  }

  const apiKeyResult = getFullEnrichApiKey();
  if (!apiKeyResult.success) {
    throw new Error(apiKeyResult.error);
  }

  const company = await fetchTwentyCompany(companyId);
  if (!isDefined(company)) {
    logger.warn(`Company ${companyId} not found.`);

    return { status: 'missing' };
  }

  const lookup = await runOrScheduleRetry({
    run: () => lookupCompany({ company, apiKey: apiKeyResult.apiKey }),
    payload: { companyId, attempt },
    logicFunctionUniversalIdentifier:
      ENRICH_COMPANY_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  });

  if ('retryScheduled' in lookup) {
    return lookup;
  }

  if (lookup.status === 'found') {
    await updateCompanyInTwenty({
      companyId,
      updateData: buildTwentyCompany({
        existingCompany: company,
        company: lookup.company,
        enrichedAt: new Date().toISOString(),
      }),
      client: new CoreApiClient(),
    });
  }

  logger.info(`FullEnrich lookup of company ${companyId}: ${lookup.status}.`);

  return { status: lookup.status };
};

export default defineLogicFunction({
  universalIdentifier: ENRICH_COMPANY_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'enrich-company',
  description:
    'Looks up one enqueued company on FullEnrich and writes the result onto it',
  timeoutSeconds: 60,
  handler,
});
