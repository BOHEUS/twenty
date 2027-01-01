import { describe, expect, it } from 'vitest';

import companyTypeField from 'src/fields/company/fullenrich-company-type.field';
import headcountRangeField from 'src/fields/company/fullenrich-headcount-range.field';
import seniorityField from 'src/fields/person/fullenrich-seniority.field';
import {
  COMPANY_TYPES,
  HEADCOUNT_RANGE_BY_FULLENRICH_VALUE,
  SENIORITIES,
} from 'src/logic-functions/types/twenty.types';

describe.each([
  { field: companyTypeField, writtenValues: [...COMPANY_TYPES] },
  {
    field: headcountRangeField,
    writtenValues: Object.values(HEADCOUNT_RANGE_BY_FULLENRICH_VALUE),
  },
  { field: seniorityField, writtenValues: [...SENIORITIES] },
])('$field.config.name options', ({ field, writtenValues }) => {
  const optionValues = (field.config.options ?? []).map(({ value }) => value);

  it('should use values the server accepts', () => {
    for (const value of optionValues) {
      expect(value).toMatch(/^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/);
    }
  });

  it('should match the values enrichment writes', () => {
    expect([...optionValues].sort()).toEqual([...writtenValues].sort());
  });
});
