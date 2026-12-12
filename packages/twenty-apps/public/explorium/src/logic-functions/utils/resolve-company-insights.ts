import { isArray, isNonEmptyString, isString } from '@sniptt/guards';

import { EXPLORIUM_COMPANY_INSIGHTS_VARIABLE_NAME } from 'src/constants/application-variable-names';
import { COMPANY_INSIGHT_OPTIONS } from 'src/constants/company-insight-options';
import { type ExploriumCompanyInsight } from 'src/types/explorium-company-insight';

const COMPANY_INSIGHTS: ReadonlySet<string> = new Set(
  COMPANY_INSIGHT_OPTIONS.map((option) => option.value),
);

const isCompanyInsight = (value: unknown): value is ExploriumCompanyInsight =>
  isString(value) && COMPANY_INSIGHTS.has(value);

export const resolveCompanyInsights = (): ExploriumCompanyInsight[] => {
  const rawValue = process.env[EXPLORIUM_COMPANY_INSIGHTS_VARIABLE_NAME];

  if (!isNonEmptyString(rawValue?.trim())) {
    return [];
  }

  try {
    const companyInsights: unknown = JSON.parse(rawValue);

    return isArray(companyInsights)
      ? Array.from(new Set(companyInsights.filter(isCompanyInsight)))
      : [];
  } catch {
    return [];
  }
};
