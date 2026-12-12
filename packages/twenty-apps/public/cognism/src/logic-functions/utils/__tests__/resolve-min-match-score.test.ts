import { describe, expect, it } from 'vitest';

import { resolveMinMatchScore } from 'src/logic-functions/utils/resolve-min-match-score';

const RANGE_ERROR = 'Minimum match score must be a number of 0 or more.';

describe('resolveMinMatchScore', () => {
  it('accepts any non-negative score, since Cognism scores are unnormalised', () => {
    expect(resolveMinMatchScore(0)).toBe(0);
    expect(resolveMinMatchScore(80.5)).toBe(80.5);
    expect(resolveMinMatchScore(250)).toBe(250);
  });

  it('returns undefined when no score was requested', () => {
    expect(resolveMinMatchScore()).toBeUndefined();
    expect(resolveMinMatchScore(undefined)).toBeUndefined();
  });

  it('throws for a negative or non-finite score', () => {
    expect(() => resolveMinMatchScore(-1)).toThrow(RANGE_ERROR);
    expect(() => resolveMinMatchScore(Number.POSITIVE_INFINITY)).toThrow(RANGE_ERROR);
    expect(() => resolveMinMatchScore(Number.NaN)).toThrow(RANGE_ERROR);
  });
});
