import { toText } from 'src/logic-functions/utils/to-text';
import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';
import { type CompanyMatchKeys } from 'src/logic-functions/types/company-match-keys';
import { pruneUndefined } from 'src/logic-functions/data/prune-undefined';

// a person match names the employer only; it carries no company id or domain
export const buildCompanyMatchKeys = (
  personData: CognismPersonData,
): CompanyMatchKeys => pruneUndefined({ name: toText(personData.companyName) });
