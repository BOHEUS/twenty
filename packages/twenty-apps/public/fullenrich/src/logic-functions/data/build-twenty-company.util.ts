import { isNonEmptyArray, isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { matchSelectValue } from 'src/logic-functions/data/match-select-value.util';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import {
  type FullEnrichCompany,
  type FullEnrichCompanyAddress,
} from 'src/logic-functions/types/fullenrich.types';
import {
  COMPANY_TYPES,
  type ExistingTwentyCompany,
  HEADCOUNT_RANGE_BY_FULLENRICH_VALUE,
  type HeadcountRange,
  type TwentyAddress,
  type TwentyCompanyUpdate,
} from 'src/logic-functions/types/twenty.types';

// headquarters can come back as an empty object, which must not blank out an
// address the record already holds
const buildAddress = (
  headquarters: FullEnrichCompanyAddress | undefined,
): TwentyAddress | undefined => {
  if (!isDefined(headquarters)) {
    return undefined;
  }

  const hasAnyAddressPart = [
    headquarters.line1,
    headquarters.city,
    headquarters.region,
    headquarters.country,
  ].some(isNonEmptyString);

  if (!hasAnyAddressPart) {
    return undefined;
  }

  return {
    addressStreet1: headquarters.line1 ?? '',
    // line2 is a full location string (city, region, postcode, country code),
    // not a second street line, so it is left out rather than duplicating the
    // parsed fields below
    addressStreet2: '',
    addressCity: headquarters.city ?? '',
    addressState: headquarters.region ?? '',
    // The postcode is only available inside line2, unparsed
    addressPostcode: '',
    addressCountry: headquarters.country ?? '',
  };
};

const HEADCOUNT_RANGES = new Map<string, HeadcountRange>(
  Object.entries(HEADCOUNT_RANGE_BY_FULLENRICH_VALUE),
);

// Filled only when every part is empty: completing a partial address could mix
// two different locations
const isEmptyAddress = (address: TwentyAddress | null | undefined): boolean =>
  ![
    address?.addressStreet1,
    address?.addressStreet2,
    address?.addressCity,
    address?.addressState,
    address?.addressPostcode,
    address?.addressCountry,
  ].some(isNonEmptyString);

// Standard fields belong to the user, so they are only filled when empty
export const buildTwentyCompany = ({
  existingCompany,
  company,
  enrichedAt,
}: {
  existingCompany: ExistingTwentyCompany;
  company: FullEnrichCompany;
  enrichedAt: string;
}): TwentyCompanyUpdate => {
  const professionalNetwork = company.social_profiles?.professional_network;
  // Twenty's domainName holds a domain, so the bare one wins over the full URL
  const domainName = isNonEmptyString(company.domain)
    ? company.domain
    : sanitizeDomain(company.website);
  const address = buildAddress(company.locations?.headquarters);
  const companyType = matchSelectValue(company.company_type, COMPANY_TYPES);
  const headcountRange = HEADCOUNT_RANGES.get(
    company.headcount_range?.trim() ?? '',
  );

  return {
    fullEnrichEnrichedAt: enrichedAt,
    ...(!isNonEmptyString(existingCompany.name) &&
      isNonEmptyString(company.name) && { name: company.name }),
    ...(isNonEmptyString(company.id) && {
      fullEnrichCompanyId: company.id,
    }),
    ...(!isNonEmptyString(existingCompany.domainName?.primaryLinkUrl) &&
      isNonEmptyString(domainName) && {
        domainName: { primaryLinkLabel: '', primaryLinkUrl: domainName },
      }),
    ...(!isNonEmptyString(existingCompany.linkedinLink?.primaryLinkUrl) &&
      isNonEmptyString(professionalNetwork?.url) && {
        linkedinLink: {
          primaryLinkLabel: professionalNetwork?.handle ?? '',
          primaryLinkUrl: professionalNetwork.url,
        },
      }),
    ...(isEmptyAddress(existingCompany.address) &&
      isDefined(address) && { address }),
    ...(isNonEmptyString(company.description) && {
      fullEnrichDescription: company.description,
    }),
    // year_founded and headcount are 0 when FullEnrich does not know them
    ...(isDefined(company.year_founded) &&
      company.year_founded > 0 && {
        fullEnrichYearFounded: company.year_founded,
      }),
    ...(isDefined(company.headcount) &&
      company.headcount > 0 && { fullEnrichHeadcount: company.headcount }),
    ...(isDefined(headcountRange) && {
      fullEnrichHeadcountRange: headcountRange,
    }),
    ...(isDefined(companyType) && { fullEnrichCompanyType: companyType }),
    ...(isNonEmptyString(company.industry?.main_industry) && {
      fullEnrichIndustry: company.industry.main_industry,
    }),
    ...(isNonEmptyString(company.revenue?.range) && {
      fullEnrichRevenueRange: company.revenue.range,
    }),
    ...(isNonEmptyArray(company.specialties) && {
      fullEnrichSpecialties: company.specialties,
    }),
    ...(isNonEmptyString(company.logo_url) && {
      fullEnrichLogo: {
        primaryLinkLabel: '',
        primaryLinkUrl: company.logo_url,
      },
    }),
    ...(isNonEmptyArray(company.locations?.offices) && {
      fullEnrichOfficeLocations: company.locations.offices,
    }),
    ...(isDefined(professionalNetwork?.connection_count) &&
      professionalNetwork.connection_count > 0 && {
        fullEnrichLinkedinFollowerCount: professionalNetwork.connection_count,
      }),
  };
};
