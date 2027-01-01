import { describe, expect, it } from 'vitest';

import { normalizePartialDate } from 'src/logic-functions/utils/normalize-partial-date.util';

describe('normalizePartialDate', () => {
  it.each([
    ['2024-1-0T00:00:00.000Z', '2024-01-01T00:00:00Z'],
    ['2024-0-0T00:00:00.000Z', '2024-01-01T00:00:00Z'],
    ['2024-11-5T00:00:00.000Z', '2024-11-05T00:00:00Z'],
    ['2022-03-15T00:00:00Z', '2022-03-15T00:00:00Z'],
    ['2024-02', '2024-02-01T00:00:00Z'],
  ])('should turn %s into %s', (value, expected) => {
    expect(normalizePartialDate(value)).toBe(expected);
  });

  it.each([
    undefined,
    '',
    'Present',
    '0000-0-0T00:00:00.000Z',
    '2024-13-1T00:00:00.000Z',
    '2024-2-31T00:00:00.000Z',
  ])('should drop %s', (value) => {
    expect(normalizePartialDate(value)).toBeUndefined();
  });
});
