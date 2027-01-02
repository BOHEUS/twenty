import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { hasEnrichmentData } from 'src/logic-functions/data/has-enrichment-data.util';
import {
  type FullEnrichCompany,
  type FullEnrichContactData,
} from 'src/logic-functions/types/fullenrich.types';
import {
  type CompanySave,
  type EnrichmentSave,
  type PersonSave,
} from 'src/logic-functions/types/save-enrichment-job.types';
import { type FetchedTwentyCompany } from 'src/logic-functions/types/twenty.types';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import { logger } from 'src/logic-functions/utils/logger.util';

const isSameCompany = ({
  linkedCompany,
  returnedCompany,
}: {
  linkedCompany: FetchedTwentyCompany;
  returnedCompany: FullEnrichCompany;
}): boolean => {
  const linkedDomain = sanitizeDomain(linkedCompany.domainName?.primaryLinkUrl);
  const returnedDomain = sanitizeDomain(
    returnedCompany.domain ?? returnedCompany.website,
  );

  if (isNonEmptyString(linkedDomain) && isNonEmptyString(returnedDomain)) {
    return linkedDomain === returnedDomain;
  }

  return (
    isNonEmptyString(linkedCompany.name) &&
    isNonEmptyString(returnedCompany.name) &&
    linkedCompany.name.trim().toLowerCase() ===
      returnedCompany.name.trim().toLowerCase()
  );
};

export const buildEnrichmentSaves = ({
  records,
  linkedCompanies,
}: {
  records: FullEnrichContactData[];
  linkedCompanies: FetchedTwentyCompany[];
}): EnrichmentSave[] => {
  const linkedCompaniesById = new Map(
    linkedCompanies.map((company) => [company.id, company]),
  );
  const personSaves: PersonSave[] = [];
  const companySavesById = new Map<string, CompanySave>();

  for (const record of records) {
    const { custom, profile, contact_info: contactInfo } = record;

    if (!isNonEmptyString(custom?.personId)) {
      logger.warn('Skipping FullEnrich record without a Twenty person id.');
      continue;
    }

    if (!hasEnrichmentData(record)) {
      continue;
    }

    personSaves.push({
      type: 'person',
      recordId: custom.personId,
      profile,
      contactInfo,
    });

    const returnedCompany = profile?.employment?.current?.company;

    if (
      !isNonEmptyString(custom.companyId) ||
      !isDefined(returnedCompany) ||
      companySavesById.has(custom.companyId)
    ) {
      continue;
    }

    const linkedCompany = linkedCompaniesById.get(custom.companyId);

    if (
      !isDefined(linkedCompany) ||
      !isSameCompany({ linkedCompany, returnedCompany })
    ) {
      logger.warn(
        `Skipping company ${custom.companyId}: it is gone or is not the current employer FullEnrich returned for person ${custom.personId}.`,
      );
      continue;
    }

    companySavesById.set(linkedCompany.id, {
      type: 'company',
      recordId: linkedCompany.id,
      company: returnedCompany,
    });
  }

  return [...personSaves, ...companySavesById.values()];
};
