import { ZOOMINFO_BASE_URL } from 'src/constants/zoominfo-base-url';
import { ZOOMINFO_JSON_API_CONTENT_TYPE } from 'src/constants/zoominfo-json-api-content-type';
import { ZOOMINFO_TECHNOLOGIES_ENRICH_PATH } from 'src/constants/zoominfo-technologies-enrich-path';
import { fetchWithRetry } from 'src/logic-functions/utils/fetch-with-retry';
import { isRecord } from 'src/utils/is-record';

// Returns undefined on any failure: technologies are a bonus on top of the
// company enrichment, which is kept either way
export const fetchZoomInfoTechnologies = async ({
  accessToken,
  companyId,
}: {
  accessToken: string;
  companyId: number;
}): Promise<Record<string, unknown>[] | undefined> => {
  try {
    const response = await fetchWithRetry(
      `${ZOOMINFO_BASE_URL}${ZOOMINFO_TECHNOLOGIES_ENRICH_PATH}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': ZOOMINFO_JSON_API_CONTENT_TYPE,
          Accept: ZOOMINFO_JSON_API_CONTENT_TYPE,
        },
        body: JSON.stringify({
          data: { type: 'TechnologyEnrich', attributes: { companyId } },
        }),
      },
    );

    if (!response.ok) {
      return undefined;
    }

    const json: unknown = await response.json();
    const items = isRecord(json) && Array.isArray(json.data) ? json.data : [];

    return items.flatMap((item) =>
      isRecord(item) && isRecord(item.attributes) ? [item.attributes] : [],
    );
  } catch {
    return undefined;
  }
};
