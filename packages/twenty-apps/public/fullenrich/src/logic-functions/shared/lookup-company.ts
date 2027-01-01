import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_COMPANY_LOOKUP_URL } from 'src/constants/fullenrich-api';
import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';
import { isTransientFailure } from 'src/logic-functions/shared/is-transient-failure';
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
  | { status: 'skipped' };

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

  if (!isDefined(request)) {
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
    throw new FullEnrichUnavailableError(
      `FullEnrich request failed: ${error instanceof Error ? error.message : 'unknown error'}`,
    );
  }

  if (!response.ok) {
    const message = `FullEnrich returned ${response.status}: ${await response.text()}`;

    throw isTransientFailure(response.status)
      ? new FullEnrichUnavailableError(message)
      : new Error(message);
  }

  const body: FullEnrichCompanyLookupResponse = await response.json();
  const [match] = body.companies ?? [];

  return isDefined(match)
    ? { status: 'found', company: match }
    : { status: 'not_found' };
};
