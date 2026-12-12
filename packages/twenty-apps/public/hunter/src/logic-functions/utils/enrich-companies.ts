import { isNonEmptyString } from '@sniptt/guards';

import { HUNTER_ENRICHMENT_CREDITS } from 'src/constants/hunter-credit-costs';
import { HUNTER_TIME_LIMIT_MESSAGE } from 'src/constants/hunter-time-limit-message';
import { callHunter } from 'src/logic-functions/utils/call-hunter';
import { chargeHunterCredits } from 'src/logic-functions/utils/charge-hunter-credits';
import { getHunterCreditCostDollars } from 'src/logic-functions/utils/get-hunter-credit-cost-dollars';
import { hasCoreCompanyData } from 'src/logic-functions/utils/has-core-company-data';
import { normalizeDomain } from 'src/logic-functions/utils/normalize-domain';
import { type HunterUsage } from 'src/logic-functions/utils/lookup-hunter-person';
import { type HunterCompany } from 'src/types/hunter-company';
import { type HunterCompanyMatchParams } from 'src/types/hunter-company-match-params';
import { type HunterEnrichResult } from 'src/types/hunter-enrich-result';
import { isRecord } from 'src/utils/is-record';

type DomainResolution =
  | { outcome: 'resolved'; domain: string }
  | { outcome: 'not_found' }
  | { outcome: 'error'; httpStatus: number; message: string };

// Hunter's company enrichment needs a domain, so a company known only by name
// takes the top domain suggestion for that name
const resolveDomain = async ({
  domain,
  name,
}: HunterCompanyMatchParams): Promise<DomainResolution> => {
  if (domain !== undefined) {
    return { outcome: 'resolved', domain };
  }

  if (name === undefined) {
    return { outcome: 'not_found' };
  }

  const suggestion = await callHunter({
    path: '/domains-suggestion',
    query: { query: name, limit: '1' },
  });

  if (suggestion.status === 'error') {
    return suggestion.httpStatus === 400
      ? { outcome: 'not_found' }
      : { outcome: 'error', ...suggestion };
  }

  const [topSuggestion] =
    suggestion.status === 'found_list' ? suggestion.items : [];
  const suggestedDomain = isRecord(topSuggestion)
    ? normalizeDomain(
        isNonEmptyString(topSuggestion.domain) ? topSuggestion.domain : '',
      )
    : undefined;

  return suggestedDomain === undefined
    ? { outcome: 'not_found' }
    : { outcome: 'resolved', domain: suggestedDomain };
};

const lookupHunterCompany = async ({
  params,
  usage,
}: {
  params: HunterCompanyMatchParams;
  usage: HunterUsage;
}): Promise<HunterEnrichResult<HunterCompany>> => {
  const resolution = await resolveDomain(params);

  if (resolution.outcome !== 'resolved') {
    return resolution.outcome === 'error'
      ? {
          outcome: 'error',
          httpStatus: resolution.httpStatus,
          message: resolution.message,
        }
      : { outcome: 'not_found' };
  }

  const company = await callHunter({
    path: '/companies/find',
    query: { domain: resolution.domain },
  });

  if (company.status === 'error') {
    return {
      outcome: 'error',
      httpStatus: company.httpStatus,
      message: company.message,
    };
  }

  if (company.status !== 'found') {
    return { outcome: 'not_found' };
  }

  // The response body is untyped JSON; fields are read defensively by the mappers
  const data = company.json as HunterCompany;

  if (hasCoreCompanyData(data)) {
    usage.credits += company.creditsUsed ?? HUNTER_ENRICHMENT_CREDITS;
    usage.billedCalls += 1;
  }

  return { outcome: 'matched', data };
};

export const enrichCompanies = async (
  params: HunterCompanyMatchParams[],
  { deadline }: { deadline: number },
): Promise<HunterEnrichResult<HunterCompany>[]> => {
  const creditCostDollars = getHunterCreditCostDollars();
  const usage: HunterUsage = { credits: 0, billedCalls: 0 };
  const results: HunterEnrichResult<HunterCompany>[] = [];

  try {
    for (const entry of params) {
      results.push(
        Date.now() > deadline
          ? {
              outcome: 'error',
              httpStatus: 0,
              message: HUNTER_TIME_LIMIT_MESSAGE,
            }
          : await lookupHunterCompany({ params: entry, usage }),
      );
    }
  } finally {
    await chargeHunterCredits({
      hunterCredits: usage.credits,
      billedCalls: usage.billedCalls,
      creditCostDollars,
      resourceContext: 'hunter/company',
    });
  }

  return results;
};
