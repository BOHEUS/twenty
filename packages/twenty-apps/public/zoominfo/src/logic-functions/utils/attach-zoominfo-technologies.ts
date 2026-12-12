import { isDefined } from 'twenty-sdk/utils';

import { chunk } from 'src/logic-functions/utils/chunk';
import { fetchZoomInfoTechnologies } from 'src/logic-functions/utils/fetch-zoominfo-technologies';
import { getZoomInfoAccessTokenOrThrow } from 'src/logic-functions/utils/get-zoominfo-access-token-or-throw';
import { toNumberLike } from 'src/logic-functions/utils/to-number-like';
import { type ZoomInfoCompanyData } from 'src/types/zoominfo-company-data';
import { type ZoomInfoEnrichResult } from 'src/types/zoominfo-enrich-result';

// The technologies endpoint takes one company per request
const TECHNOLOGIES_CONCURRENCY = 5;

export const attachZoomInfoTechnologies = async (
  results: ZoomInfoEnrichResult<ZoomInfoCompanyData>[],
): Promise<ZoomInfoEnrichResult<ZoomInfoCompanyData>[]> => {
  if (process.env.ZOOMINFO_FETCH_TECHNOLOGIES !== 'true') {
    return results;
  }

  const accessToken = await getZoomInfoAccessTokenOrThrow().catch(
    () => undefined,
  );

  if (!isDefined(accessToken)) {
    return results;
  }

  const enrichedResults: ZoomInfoEnrichResult<ZoomInfoCompanyData>[] = [];

  for (const resultsChunk of chunk({
    items: results,
    size: TECHNOLOGIES_CONCURRENCY,
  })) {
    enrichedResults.push(
      ...(await Promise.all(
        resultsChunk.map(async (result) => {
          const companyId =
            result.outcome === 'matched'
              ? toNumberLike(result.data.id)
              : undefined;

          if (result.outcome !== 'matched' || !isDefined(companyId)) {
            return result;
          }

          const technologies = await fetchZoomInfoTechnologies({
            accessToken,
            companyId,
          });

          return isDefined(technologies)
            ? { ...result, data: { ...result.data, technologies } }
            : result;
        }),
      )),
    );
  }

  return enrichedResults;
};
