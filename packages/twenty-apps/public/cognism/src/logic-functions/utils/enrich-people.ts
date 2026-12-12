import { COGNISM_API_PATHS } from 'src/constants/cognism-api-paths';
import { COGNISM_PERSON_MATCH_VIEWS } from 'src/constants/cognism-match-views';
import { runCognismEnrichment } from 'src/logic-functions/utils/run-cognism-enrichment';
import { type CognismEnrichResult } from 'src/logic-functions/types/cognism-enrich-result';
import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';
import { type CognismPersonEnrichParams } from 'src/logic-functions/types/cognism-person-enrich-params';
import { isDefined } from 'src/logic-functions/data/is-defined';
import { pruneUndefined } from 'src/logic-functions/data/prune-undefined';

export const enrichPeople = (
  params: CognismPersonEnrichParams[],
): Promise<CognismEnrichResult<CognismPersonData>[]> =>
  runCognismEnrichment<CognismPersonData>({
    path: COGNISM_API_PATHS.personMatch,
    views: COGNISM_PERSON_MATCH_VIEWS,
    requests: params.map((entry) => ({
      criteria: pruneUndefined<unknown>({
        uuid: entry.cognismId,
        linkedInUrl: entry.linkedinUrl,
        email: entry.email,
        firstName: entry.firstName,
        lastName: entry.lastName,
        companyName: entry.accountName,
        companyWebsites: isDefined(entry.accountDomain)
          ? [entry.accountDomain]
          : undefined,
      }),
      minMatchScore: entry.minMatchScore,
    })),
  });
