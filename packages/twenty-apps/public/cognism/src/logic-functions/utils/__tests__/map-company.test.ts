import { describe, expect, it } from 'vitest';

import { COGNISM_COMPANY_DATA_MOCK } from 'src/logic-functions/__mocks__/cognism-company-data.mock';
import { mapCompany } from 'src/logic-functions/utils/map-company';

describe('mapCompany', () => {
  it('maps standard fields, preferring the exact revenue', () => {
    const { standard } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(standard.name).toBe('Acme');
    expect(standard.domainName).toMatchObject({ primaryLinkUrl: 'acme.com' });
    expect(standard.linkedinLink).toMatchObject({
      primaryLinkUrl: 'linkedin.com/company/acme',
    });
    expect(standard.annualRevenue).toEqual({
      amountMicros: 12_500_000_000_000,
      currencyCode: 'USD',
    });
  });

  it('builds the address from the headquarters location', () => {
    const { standard } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(standard.address).toMatchObject({
      addressStreet1: '10 Main Street',
      addressCity: 'London',
      addressState: 'Greater London',
      addressPostcode: 'EC1A 1BB',
      addressCountry: 'United Kingdom',
    });
  });

  it('falls back to the first location when none is the headquarters', () => {
    const { standard } = mapCompany({
      ...COGNISM_COMPANY_DATA_MOCK,
      location: [{ city: 'Manchester', country: 'United Kingdom' }],
    });

    expect(standard.address).toMatchObject({ addressCity: 'Manchester' });
  });

  it('maps identifiers, selects and counts, with the size range from headcount', () => {
    const { cognism } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(cognism.cognismId).toBe('cognism-account-1');
    expect(cognism.cognismCompanyType).toBe('PRIVATE');
    expect(cognism.cognismSizeRange).toBe('SIZE_201_500');
    expect(cognism.cognismHeadcount).toBe(412);
    expect(cognism.cognismFoundedYear).toBe(1998);
  });

  it('collects industries, technologies and their classification codes', () => {
    const { cognism } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(cognism.cognismIndustries).toEqual([
      'Software',
      'Information Technology',
    ]);
    expect(cognism.cognismTechnologies).toEqual(['Salesforce', 'Snowflake']);
    expect(cognism.cognismNaics).toEqual(['541511']);
    expect(cognism.cognismSic).toEqual(['7372', '62012']);
  });

  it('keeps events as raw json and drops empty ones', () => {
    const { cognism } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(cognism.cognismHiringEvent).toEqual([
      { jobTitle: 'Account Executive' },
    ]);
    expect(cognism.cognismFundingEvents).toEqual([
      { at: '2024-03-01', amount: 5_000_000 },
    ]);
    expect('cognismAcquisitionEvents' in cognism).toBe(false);
    expect('cognismIpoEvents' in cognism).toBe(false);
  });

  it('lists office phones with the headquarters number first', () => {
    const { cognism } = mapCompany(COGNISM_COMPANY_DATA_MOCK);

    expect(cognism.cognismOfficePhones).toMatchObject({
      primaryPhoneNumber: '+442071234567',
      additionalPhones: [
        { number: '+441611234567', countryCode: '', callingCode: '' },
      ],
    });
  });
});
