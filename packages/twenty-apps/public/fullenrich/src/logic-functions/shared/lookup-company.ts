import { isNonEmptyString } from '@sniptt/guards';

import { FULLENRICH_COMPANY_LOOKUP_URL } from 'src/constants/fullenrich-api';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import {
  type FullEnrichCompany,
  type FullEnrichCompanyLookupRequest,
  type FullEnrichCompanyLookupResponse,
} from 'src/logic-functions/types/fullenrich.types';
import { type TwentyCompany } from 'src/logic-functions/types/twenty.types';

export type CompanyLookupResult =
  | { status: 'found'; company: FullEnrichCompany }
  | { status: 'not_found' }
  | { status: 'skipped' }
  | { status: 'error'; error: string };

// company lookup matches on a domain or a LinkedIn URL only, not on a name
export const buildCompanyLookupRequest = (
  company: TwentyCompany,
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
  company: TwentyCompany;
  apiKey: string;
}): Promise<CompanyLookupResult> => {
  const request = buildCompanyLookupRequest(company);

  if (request === undefined) {
    return { status: 'skipped' };
  }

  let response: Response;
  try {
    response = await fetch(FULLENRICH_COMPANY_LOOKUP_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  } catch (error) {
    return {
      status: 'error',
      error: `FullEnrich request failed: ${error instanceof Error ? error.message : 'unknown error'}`,
    };
  }

  if (!response.ok) {
    return {
      status: 'error',
      error: `FullEnrich returned ${response.status}: ${await response.text()}`,
    };
  }

  const body = (await response.json()) as FullEnrichCompanyLookupResponse;
  const [match] = body.companies ?? [];

  return match === undefined
    ? { status: 'not_found' }
    : { status: 'found', company: match };
};
