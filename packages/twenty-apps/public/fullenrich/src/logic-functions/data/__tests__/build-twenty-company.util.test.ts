import { describe, expect, it } from 'vitest';

import { buildTwentyCompany } from 'src/logic-functions/data/build-twenty-company.util';
import { type ExistingTwentyCompany } from 'src/logic-functions/types/twenty.types';

const ENRICHED_AT = '2026-09-22T10:00:00.000Z';

const EMPTY_COMPANY: ExistingTwentyCompany = {
  name: '',
  domainName: { primaryLinkLabel: '', primaryLinkUrl: '' },
  linkedinLink: { primaryLinkLabel: '', primaryLinkUrl: '' },
  address: {
    addressStreet1: '',
    addressStreet2: '',
    addressCity: '',
    addressState: '',
    addressPostcode: '',
    addressCountry: '',
  },
};

describe('buildTwentyCompany', () => {
  it('should map the documented company payload', () => {
    const company = buildTwentyCompany({
      existingCompany: EMPTY_COMPANY,
      enrichedAt: ENRICHED_AT,
      company: {
        id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        name: 'Example Inc',
        domain: 'example.com',
        website: 'https://www.example.com',
        description: 'Leading example company',
        year_founded: 2010,
        headcount: 250,
        headcount_range: '201-500',
        company_type: 'Privately Held',
        locations: {
          headquarters: {
            line1: '123 Market St',
            line2: 'San Francisco, CA 94105, US',
            city: 'San Francisco',
            region: 'California',
            country: 'United States',
          },
          offices: [{ line1: '456 Broadway', line2: 'New York, NY 10013, US' }],
        },
        industry: { main_industry: 'Software Development' },
        revenue: { range: '$10M-$50M', confidence: 'HIGH' },
        specialties: ['Data Enrichment'],
        social_profiles: {
          professional_network: {
            url: 'https://www.linkedin.com/company/example-inc',
            handle: 'example-inc',
            connection_count: 12000,
          },
        },
      },
    });

    expect(company).toMatchObject({
      name: 'Example Inc',
      domainName: { primaryLinkLabel: '', primaryLinkUrl: 'example.com' },
      fullEnrichHeadcount: 250,
      fullEnrichHeadcountRange: 'TWO_HUNDRED_ONE_TO_FIVE_HUNDRED',
      fullEnrichCompanyType: 'PRIVATELY_HELD',
      fullEnrichIndustry: 'Software Development',
      fullEnrichRevenueRange: '$10M-$50M',
      fullEnrichYearFounded: 2010,
      fullEnrichLinkedinFollowerCount: 12000,
      fullEnrichEnrichedAt: ENRICHED_AT,
    });
  });

  it('should keep the unparsed location string out of the second street line', () => {
    const company = buildTwentyCompany({
      existingCompany: EMPTY_COMPANY,
      enrichedAt: ENRICHED_AT,
      company: {
        locations: {
          headquarters: {
            line1: '123 Market St',
            line2: 'San Francisco, CA 94105, US',
            city: 'San Francisco',
            region: 'California',
            country: 'United States',
          },
        },
      },
    });

    expect(company.address).toEqual({
      addressStreet1: '123 Market St',
      addressStreet2: '',
      addressCity: 'San Francisco',
      addressState: 'California',
      addressPostcode: '',
      addressCountry: 'United States',
    });
  });

  it('should not blank out an address when headquarters comes back empty', () => {
    const company = buildTwentyCompany({
      existingCompany: EMPTY_COMPANY,
      enrichedAt: ENRICHED_AT,
      company: { name: 'Example Inc', locations: { headquarters: {} } },
    });

    expect(company).not.toHaveProperty('address');
  });

  it('should treat a zero year founded and headcount as unknown', () => {
    const company = buildTwentyCompany({
      existingCompany: EMPTY_COMPANY,
      enrichedAt: ENRICHED_AT,
      company: { year_founded: 0, headcount: 0, headcount_range: '11-50' },
    });

    expect(company).not.toHaveProperty('fullEnrichYearFounded');
    expect(company).not.toHaveProperty('fullEnrichHeadcount');
    expect(company.fullEnrichHeadcountRange).toBe('ELEVEN_TO_FIFTY');
  });

  it('should fall back to the website when no bare domain came back', () => {
    const company = buildTwentyCompany({
      existingCompany: EMPTY_COMPANY,
      enrichedAt: ENRICHED_AT,
      company: { website: 'https://www.example.com/careers?utm=x' },
    });

    expect(company.domainName?.primaryLinkUrl).toBe('example.com');
  });

  it('should keep the standard values the company already holds', () => {
    const company = buildTwentyCompany({
      existingCompany: {
        name: 'Example',
        domainName: { primaryLinkLabel: '', primaryLinkUrl: 'example.org' },
        linkedinLink: {
          primaryLinkLabel: '',
          primaryLinkUrl: 'https://www.linkedin.com/company/example',
        },
        address: { ...EMPTY_COMPANY.address, addressPostcode: '94105' },
      },
      enrichedAt: ENRICHED_AT,
      company: {
        name: 'Example Inc',
        domain: 'example.com',
        headcount: 250,
        locations: { headquarters: { city: 'San Francisco' } },
        social_profiles: {
          professional_network: {
            url: 'https://www.linkedin.com/company/example-inc',
          },
        },
      },
    });

    expect(company).toEqual({
      fullEnrichEnrichedAt: ENRICHED_AT,
      fullEnrichHeadcount: 250,
    });
  });
});
