import { COGNISM_API_PATHS } from 'src/constants/cognism-api-paths';
import { COGNISM_COMPANY_MATCH_VIEWS } from 'src/constants/cognism-match-views';
import { runCognismEnrichment } from 'src/logic-functions/utils/run-cognism-enrichment';
import { type CognismCompanyData } from 'src/logic-functions/types/cognism-company-data';
import { type CognismCompanyEnrichParams } from 'src/logic-functions/types/cognism-company-enrich-params';
import { type CognismEnrichResult } from 'src/logic-functions/types/cognism-enrich-result';
import { isDefined } from 'src/logic-functions/data/is-defined';
import { pruneUndefined } from 'src/logic-functions/data/prune-undefined';

export const enrichCompanies = (
  params: CognismCompanyEnrichParams[],
): Promise<CognismEnrichResult<CognismCompanyData>[]> =>
  runCognismEnrichment<CognismCompanyData>({
    path: COGNISM_API_PATHS.companyMatch,
    views: COGNISM_COMPANY_MATCH_VIEWS,
    requests: params.map((entry) => ({
      criteria: pruneUndefined<unknown>({
        uuid: entry.cognismId,
        websites: isDefined(entry.domain) ? [entry.domain] : undefined,
        name: entry.name,
        linkedInUrl: entry.linkedinUrl,
      }),
      minMatchScore: entry.minMatchScore,
    })),
  });
