import { isDefined } from 'twenty-shared/utils';

// Capped at 99 so only the job's completed state reports 100.
export const computeJobProgressPercentage = ({
  processedCount,
  totalCount,
}: {
  processedCount: number;
  totalCount: number | null | undefined;
}): number =>
  isDefined(totalCount) && totalCount > 0
    ? Math.min(99, Math.floor((100 * processedCount) / totalCount))
    : 0;
