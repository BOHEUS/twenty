import { type ApolloRecord } from 'src/logic-functions/types/apollo-record.type';
import { toJsonObject } from 'src/logic-functions/data/to-json';
import { toText } from 'src/logic-functions/data/to-text';

// Apollo polls on the top-level request_id_str, and only while the phone
// lookup it started is pending
export const readPhoneRequestId = (
  response: ApolloRecord,
): string | undefined => {
  const phoneEnrichments = [
    toJsonObject(response.phone_enrichment),
    ...(Array.isArray(response.matches) ? response.matches : []).map((match) =>
      toJsonObject(toJsonObject(match)?.phone_enrichment),
    ),
    toJsonObject(toJsonObject(response.person)?.phone_enrichment),
  ];
  const isPending = phoneEnrichments.some(
    (phoneEnrichment) => toText(phoneEnrichment?.status) === 'pending',
  );

  return isPending ? toText(response.request_id_str) : undefined;
};
