import { computeJobProgressPercentage } from 'src/engine/core-modules/message-queue/utils/compute-job-progress-percentage.util';

describe('computeJobProgressPercentage', () => {
  it('rounds down the processed share', () => {
    expect(
      computeJobProgressPercentage({ processedCount: 1, totalCount: 3 }),
    ).toBe(33);
  });

  it('never reports 100 before the job completes', () => {
    expect(
      computeJobProgressPercentage({ processedCount: 12, totalCount: 10 }),
    ).toBe(99);
  });

  it('reports 0 when the total is unknown or empty', () => {
    expect(
      computeJobProgressPercentage({ processedCount: 5, totalCount: null }),
    ).toBe(0);
    expect(
      computeJobProgressPercentage({ processedCount: 0, totalCount: 0 }),
    ).toBe(0);
  });
});
