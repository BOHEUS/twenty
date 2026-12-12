import { isDefined } from 'twenty-sdk/utils';

import { LUSHA_FETCH_SIGNALS_VARIABLE_NAME } from 'src/constants/application-variable-names.constant';
import { toText } from 'src/logic-functions/data/to-text';
import { type LushaApiResult } from 'src/logic-functions/types/lusha-api-result.type';
import { type LushaRecord } from 'src/logic-functions/types/lusha-record.type';
import { callLushaApi } from 'src/logic-functions/utils/call-lusha-api';

const SIGNAL_RESULT_METADATA_KEYS = new Set([
  'id',
  'companyName',
  'domain',
  'error',
]);

const toSignalsByType = (
  signalResult: LushaRecord,
): LushaRecord | undefined => {
  const signalsByType = Object.fromEntries(
    Object.entries(signalResult).filter(
      ([key, value]) =>
        !SIGNAL_RESULT_METADATA_KEYS.has(key) &&
        Array.isArray(value) &&
        value.length > 0,
    ),
  );

  return Object.keys(signalsByType).length > 0 ? signalsByType : undefined;
};

// Signals are a bonus on top of the enrichment Lusha already billed, so a
// failed signals call keeps the enrichment and leaves signals out
export const attachLushaSignals = async ({
  path,
  apiKey,
  enrichResult,
}: {
  path: '/contacts/signals' | '/companies/signals';
  apiKey: string;
  enrichResult: LushaApiResult;
}): Promise<LushaApiResult> => {
  if (
    !enrichResult.success ||
    process.env[LUSHA_FETCH_SIGNALS_VARIABLE_NAME] !== 'true'
  ) {
    return enrichResult;
  }

  const ids = [
    ...new Set(enrichResult.data.map((match) => toText(match.id))),
  ].filter(isDefined);

  if (ids.length === 0) {
    return enrichResult;
  }

  const signalsResult = await callLushaApi({
    path,
    apiKey,
    body: { ids, signalTypes: ['allSignals'] },
  });

  if (!signalsResult.success) {
    return enrichResult;
  }

  const signalsById = new Map(
    signalsResult.data.flatMap((signalResult) => {
      const id = toText(signalResult.id);
      const signals = toSignalsByType(signalResult);

      return isDefined(id) && isDefined(signals)
        ? [[id, signals] as const]
        : [];
    }),
  );

  return {
    ...enrichResult,
    data: enrichResult.data.map((match) => {
      const signals = signalsById.get(toText(match.id) ?? '');

      return isDefined(signals) ? { ...match, signals } : match;
    }),
    creditsCharged:
      isDefined(enrichResult.creditsCharged) ||
      isDefined(signalsResult.creditsCharged)
        ? (enrichResult.creditsCharged ?? 0) +
          (signalsResult.creditsCharged ?? 0)
        : undefined,
  };
};
