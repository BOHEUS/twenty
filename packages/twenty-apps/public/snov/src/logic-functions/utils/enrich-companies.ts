import { SNOV_TIME_LIMIT_MESSAGE } from 'src/constants/snov-time-limit-message';
import { chargeSnovCredits } from 'src/logic-functions/utils/charge-snov-credits';
import {
  findSnovDomainsByName,
  toCompanyNameKey,
} from 'src/logic-functions/utils/find-snov-domains-by-name';
import { getSnovCreditCostDollars } from 'src/logic-functions/utils/get-snov-credit-cost-dollars';
import { searchSnovDomain } from 'src/logic-functions/utils/search-snov-domain';
import { type SnovCompanyData } from 'src/types/snov-company-data';
import { type SnovCompanyMatchParams } from 'src/types/snov-company-match-params';
import { type SnovEnrichResult } from 'src/types/snov-enrich-result';
import { isDefined } from 'src/utils/is-defined';

const RESOURCE_CONTEXT = 'snov/company';

export const enrichCompanies = async (
  params: SnovCompanyMatchParams[],
  { deadline }: { deadline: number },
): Promise<SnovEnrichResult<SnovCompanyData>[]> => {
  const creditCostDollars = getSnovCreditCostDollars();
  const names = params
    .filter((entry) => !isDefined(entry.domain))
    .map((entry) => entry.name)
    .filter(isDefined);
  const domainsByName =
    names.length > 0
      ? await findSnovDomainsByName({ names, deadline })
      : undefined;
  const results: SnovEnrichResult<SnovCompanyData>[] = [];

  for (const entry of params) {
    const domain =
      entry.domain ??
      (domainsByName?.ok && isDefined(entry.name)
        ? domainsByName.domainByName.get(toCompanyNameKey(entry.name))
        : undefined);

    if (Date.now() > deadline) {
      results.push({
        outcome: 'error',
        httpStatus: 0,
        message: SNOV_TIME_LIMIT_MESSAGE,
      });
    } else if (isDefined(domain)) {
      results.push(await searchSnovDomain({ domain, deadline }));
    } else if (isDefined(domainsByName) && !domainsByName.ok) {
      results.push({
        outcome: 'error',
        httpStatus: domainsByName.httpStatus,
        message: domainsByName.message,
      });
    } else {
      results.push({ outcome: 'not_found' });
    }
  }

  await chargeSnovCredits({
    // Snov.io charges one credit per domain found by name and one per domain
    // search that returns results
    snovCredits:
      (domainsByName?.ok ? domainsByName.domainByName.size : 0) +
      results.filter((result) => result.outcome === 'matched').length,
    creditCostDollars,
    resourceContext: RESOURCE_CONTEXT,
  });

  return results;
};
