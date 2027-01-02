import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_COMPANY_LOOKUP_URL } from 'src/constants/fullenrich-api';
import { postToFullEnrich } from 'src/logic-functions/shared/post-to-fullenrich';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import {
  type FullEnrichCompany,
  type FullEnrichCompanyLookupRequest,
  type FullEnrichCompanyLookupResponse,
} from 'src/logic-functions/types/fullenrich.types';
import { type FetchedTwentyCompany } from 'src/logic-functions/types/twenty.types';

export type CompanyLookupResult =
  | { status: 'found'; company: FullEnrichCompany }
  | { status: 'not_found' }
  | { status: 'skipped' };

// company lookup matches on a domain or a LinkedIn URL only, not on a name
export const buildCompanyLookupRequest = (
  company: FetchedTwentyCompany,
): FullEnrichCompanyLookupRequest | undefined => {
  const domain = sanitizeDomain(company.domainName?.primaryLinkUrl);
  const linkedinUrl = company.linkedinLink?.primaryLinkUrl?.trim();

  if (!isNonEmptyString(domain) && !isNonEmptyString(linkedinUrl)) {
    return undefined;
  }

  return {
    ...(isNonEmptyString(domain) && { domain }),
    ...(isNonEmptyString(linkedinUrl) && {
      professional_network_url: linkedinUrl,
    }),
  };
};

export const lookupCompany = async ({
  company,
  apiKey,
}: {
  company: FetchedTwentyCompany;
  apiKey: string;
}): Promise<CompanyLookupResult> => {
  const request = buildCompanyLookupRequest(company);

  if (!isDefined(request)) {
    return { status: 'skipped' };
  }

  const response = await postToFullEnrich({
    url: FULLENRICH_COMPANY_LOOKUP_URL,
    request,
    apiKey,
  });
  const body: FullEnrichCompanyLookupResponse = await response.json();
  const [match] = body.companies ?? [];

  return isDefined(match)
    ? { status: 'found', company: match }
    : { status: 'not_found' };
};
