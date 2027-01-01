const PARTIAL_DATE_PATTERN = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?(?:T.*)?$/;

// FullEnrich sends 0 for a month or day it does not know, as in
// 2024-1-0T00:00:00.000Z, which Twenty rejects. Unknown parts become 1.
export const normalizePartialDate = (
  value: string | undefined,
): string | undefined => {
  const match = value?.trim().match(PARTIAL_DATE_PATTERN);

  if (!match) {
    return undefined;
  }

  const year = Number(match[1]);
  const month = Number(match[2] ?? 0) || 1;
  const day = Number(match[3] ?? 0) || 1;
  const date = new Date(Date.UTC(year, month - 1, day));

  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  return year > 0 && isRealDate
    ? `${date.toISOString().slice(0, 10)}T00:00:00Z`
    : undefined;
};
