import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';

import { FULLENRICH_COMPANY_LOOKUP_CONCURRENCY } from 'src/constants/fullenrich-api';
import { ENRICH_COMPANIES_FUNCTION_PATH } from 'src/constants/universal-identifiers';
import { buildTwentyCompany } from 'src/logic-functions/data/build-twenty-company.util';
import { fetchTwentyCompanies } from 'src/logic-functions/data/fetch-records.util';
import { updateCompanyInTwenty } from 'src/logic-functions/data/update-records.util';
import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';
import { lookupCompany } from 'src/logic-functions/shared/lookup-company';
import { chunk } from 'src/logic-functions/utils/chunk.util';

export type EnrichCompaniesResult = {
  enriched: number;
  notFound: number;
  skipped: number;
  errors: string[];
};

export const enrichCompaniesHandler = async (
  params: RoutePayload<{ recordIds?: string[] }>,
): Promise<EnrichCompaniesResult | { error: string }> => {
  const recordIds = [
    ...new Set(params.body?.recordIds?.filter(isNonEmptyString) ?? []),
  ];

  if (recordIds.length === 0) {
    return { error: 'No record ids were given to enrich.' };
  }

  const apiKeyResult = getFullEnrichApiKey();
  if (!apiKeyResult.success) {
    return { error: apiKeyResult.error };
  }

  const companies = await fetchTwentyCompanies(recordIds);
  const client = new CoreApiClient();
  const result: EnrichCompaniesResult = {
    enriched: 0,
    notFound: 0,
    skipped: 0,
    errors: [],
  };

  for (const companiesChunk of chunk({
    items: companies,
    size: FULLENRICH_COMPANY_LOOKUP_CONCURRENCY,
  })) {
    await Promise.all(
      companiesChunk.map(async (company) => {
        const lookup = await lookupCompany({
          company,
          apiKey: apiKeyResult.apiKey,
        });

        if (lookup.status === 'skipped') {
          result.skipped += 1;
          return;
        }

        if (lookup.status === 'not_found') {
          result.notFound += 1;
          return;
        }

        if (lookup.status === 'error') {
          result.errors.push(`${company.id}: ${lookup.error}`);
          return;
        }

        await updateCompanyInTwenty({
          companyId: company.id,
          updateData: buildTwentyCompany({
            company: lookup.company,
            enrichedAt: new Date().toISOString(),
          }),
          client,
        });
        result.enriched += 1;
      }),
    );
  }

  return result;
};

export default defineLogicFunction({
  universalIdentifier: '98364f95-b5ea-4988-bbc2-01f9c96a884f',
  name: 'enrich-companies',
  description:
    'Looks up the selected companies on FullEnrich by domain or LinkedIn URL and writes the result onto them',
  timeoutSeconds: 300,
  handler: enrichCompaniesHandler,
  httpRouteTriggerSettings: {
    path: ENRICH_COMPANIES_FUNCTION_PATH,
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
