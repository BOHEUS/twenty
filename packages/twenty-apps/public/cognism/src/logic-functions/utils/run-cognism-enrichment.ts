import { isNumber, isObject } from '@sniptt/guards';

import { COGNISM_MATCH_CONCURRENCY } from 'src/constants/cognism-match-concurrency';
import { chunk } from 'src/logic-functions/utils/chunk';
import { postCognismRequest } from 'src/logic-functions/utils/post-cognism-request';
import { type CognismEnrichResult } from 'src/logic-functions/types/cognism-enrich-result';
import { type CognismMatchInfo } from 'src/logic-functions/types/cognism-match-info';

export type CognismEnrichmentRequest = {
  criteria: Record<string, unknown>;
  minMatchScore?: number;
};

const matchOne = async <TData extends { match?: CognismMatchInfo | null }>({
  path,
  views,
  request,
}: {
  path: string;
  views: readonly string[];
  request: CognismEnrichmentRequest;
}): Promise<CognismEnrichResult<TData>> => {
  const outcome = await postCognismRequest({
    path,
    views,
    body: request.criteria,
  });

  if (!outcome.ok) {
    return {
      outcome: 'error',
      httpStatus: outcome.httpStatus,
      message: outcome.message,
    };
  }

  if (!isObject(outcome.json)) {
    return {
      outcome: 'error',
      httpStatus: outcome.httpStatus,
      message: `Cognism returned an unexpected match payload (HTTP ${outcome.httpStatus}).`,
    };
  }

  const data = outcome.json as TData;
  const matchScore = isNumber(data.match?.score) ? data.match.score : undefined;

  if (data.match?.status !== 'MATCHED') {
    return { outcome: 'not_found', httpStatus: outcome.httpStatus };
  }

  if (
    isNumber(request.minMatchScore) &&
    (!isNumber(matchScore) || matchScore < request.minMatchScore)
  ) {
    return { outcome: 'not_found', httpStatus: outcome.httpStatus };
  }

  return {
    outcome: 'matched',
    httpStatus: outcome.httpStatus,
    matchScore,
    data,
  };
};

export const runCognismEnrichment = async <
  TData extends { match?: CognismMatchInfo | null },
>({
  path,
  views,
  requests,
}: {
  path: string;
  views: readonly string[];
  requests: CognismEnrichmentRequest[];
}): Promise<CognismEnrichResult<TData>[]> => {
  const results: CognismEnrichResult<TData>[] = [];

  for (const requestsChunk of chunk({
    items: requests,
    size: COGNISM_MATCH_CONCURRENCY,
  })) {
    results.push(
      ...(await Promise.all(
        requestsChunk.map((request) =>
          matchOne<TData>({ path, views, request }),
        ),
      )),
    );
  }

  return results;
};
