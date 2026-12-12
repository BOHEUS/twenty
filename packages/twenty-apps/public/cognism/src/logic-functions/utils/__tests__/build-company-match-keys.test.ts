import { describe, expect, it } from 'vitest';

import { buildCompanyMatchKeys } from 'src/logic-functions/utils/build-company-match-keys';
import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';

describe('buildCompanyMatchKeys', () => {
  it('uses the trimmed employer name Cognism returns', () => {
    expect(
      buildCompanyMatchKeys({ companyName: '  Acme ' } as CognismPersonData),
    ).toEqual({ name: 'Acme' });
  });

  it('returns no keys when the employer name is missing or blank', () => {
    expect(buildCompanyMatchKeys({} as CognismPersonData)).toEqual({});
    expect(
      buildCompanyMatchKeys({ companyName: '   ' } as CognismPersonData),
    ).toEqual({});
  });
});
