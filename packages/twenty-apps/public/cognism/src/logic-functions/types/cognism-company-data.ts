import { type CognismLocation } from 'src/logic-functions/types/cognism-location';
import { type CognismMatchInfo } from 'src/logic-functions/types/cognism-match-info';

export type CognismIndustry = {
  name?: string | null;
  isPrimary?: boolean | null;
  naics?: string[] | null;
  sicUs?: string[] | null;
  sicUk?: string[] | null;
};

export type CognismCompanyData = {
  match?: CognismMatchInfo | null;
  uuid?: string | null;
  name?: string | null;
  description?: string | null;
  headcount?: number | null;
  revenue?: number | null;
  revenueExact?: number | null;
  founded?: number | null;
  type?: string | null;
  website?: string | null;
  linkedInUrl?: string | null;
  location?: CognismLocation[] | null;
  industry?: CognismIndustry[] | null;
  technology?: { name?: string | null }[] | null;
  hiringEvent?: unknown[] | null;
  fundingEvent?: unknown[] | null;
  acquisitionEvent?: unknown[] | null;
  ipoEvent?: unknown[] | null;
};
