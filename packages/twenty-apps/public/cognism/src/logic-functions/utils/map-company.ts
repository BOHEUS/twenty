import { isArray } from '@sniptt/guards';

import { COMPANY_TYPE_OPTIONS } from 'src/constants/company-type-options';
import { buildAddress } from 'src/logic-functions/utils/build-address';
import { buildAllowedValues } from 'src/logic-functions/utils/build-allowed-values';
import { buildCurrencyFromUsd } from 'src/logic-functions/utils/build-currency-from-usd';
import { buildLinks } from 'src/logic-functions/utils/build-links';
import { buildPhones } from 'src/logic-functions/utils/build-phones';
import { buildSizeRange } from 'src/logic-functions/utils/build-size-range';
import { normalizeDomain } from 'src/logic-functions/utils/normalize-domain';
import { normalizeLinkedinUrl } from 'src/logic-functions/utils/normalize-linkedin-url';
import { pickHeadquarters } from 'src/logic-functions/utils/pick-headquarters';
import { pickSelect } from 'src/logic-functions/utils/pick-select';
import { toJsonArray } from 'src/logic-functions/utils/to-json-array';
import { toNumber } from 'src/logic-functions/utils/to-number';
import { toStringArray } from 'src/logic-functions/utils/to-string-array';
import { toText } from 'src/logic-functions/utils/to-text';
import { type CognismCompanyData } from 'src/logic-functions/types/cognism-company-data';
import { type MappedRecord } from 'src/logic-functions/types/mapped-record';
import { pruneUndefined } from 'src/logic-functions/data/prune-undefined';

const COMPANY_TYPE_VALUES = buildAllowedValues(COMPANY_TYPE_OPTIONS);

export const mapCompany = (companyData: CognismCompanyData): MappedRecord => {
  const locations = isArray(companyData.location) ? companyData.location : [];
  const industries = isArray(companyData.industry) ? companyData.industry : [];
  const technologies = isArray(companyData.technology)
    ? companyData.technology
    : [];
  const headquarters = pickHeadquarters(locations);

  const standard = pruneUndefined({
    name: toText(companyData.name),
    domainName: buildLinks({ url: normalizeDomain(companyData.website) }),
    linkedinLink: buildLinks({
      url: normalizeLinkedinUrl(companyData.linkedInUrl),
    }),
    annualRevenue: buildCurrencyFromUsd(
      companyData.revenueExact ?? companyData.revenue,
    ),
    address: buildAddress({
      street1: headquarters?.street,
      city: headquarters?.city,
      state: headquarters?.state,
      postcode: headquarters?.zip,
      country: headquarters?.country,
    }),
  });

  const cognism = pruneUndefined({
    cognismId: toText(companyData.uuid),

    cognismCompanyType: pickSelect({
      raw: companyData.type,
      allowedValues: COMPANY_TYPE_VALUES,
    }),
    cognismSizeRange: buildSizeRange({
      sizeFrom: companyData.headcount,
      sizeTo: undefined,
    }),

    cognismDescription: toText(companyData.description),

    cognismFoundedYear: toNumber(companyData.founded),
    cognismHeadcount: toNumber(companyData.headcount),

    cognismIndustries: toStringArray(
      industries.map((industry) => industry?.name),
    ),
    cognismTechnologies: toStringArray(
      technologies.map((technology) => technology?.name),
    ),

    cognismLocations: toJsonArray(locations),
    cognismNaics: toStringArray(
      industries.flatMap((industry) => industry?.naics ?? []),
    ),
    cognismSic: toStringArray(
      industries.flatMap((industry) => [
        ...(industry?.sicUs ?? []),
        ...(industry?.sicUk ?? []),
      ]),
    ),
    cognismHiringEvent: toJsonArray(companyData.hiringEvent),
    cognismFundingEvents: toJsonArray(companyData.fundingEvent),
    cognismAcquisitionEvents: toJsonArray(companyData.acquisitionEvent),
    cognismIpoEvents: toJsonArray(companyData.ipoEvent),

    cognismOfficePhones: buildPhones(
      [headquarters, ...locations].map((location) => location?.phoneNumber),
    ),
  });

  return { standard, cognism };
};
