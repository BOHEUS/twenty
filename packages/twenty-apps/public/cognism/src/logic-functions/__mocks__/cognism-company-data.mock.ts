import { type CognismCompanyData } from 'src/logic-functions/types/cognism-company-data';

export const COGNISM_COMPANY_DATA_MOCK: CognismCompanyData = {
  match: { status: 'MATCHED', score: 88 },
  uuid: 'cognism-account-1',
  name: 'Acme',
  website: 'https://www.acme.com',
  linkedInUrl: 'https://www.linkedin.com/company/acme/',
  revenue: 12_000_000,
  revenueExact: 12_500_000,
  location: [
    {
      street: '1 Side Street',
      city: 'Manchester',
      country: 'United Kingdom',
      type: 'Branch',
      phoneNumber: '+441611234567',
    },
    {
      street: '10 Main Street',
      city: 'London',
      state: 'Greater London',
      zip: 'EC1A 1BB',
      country: 'United Kingdom',
      type: 'HQ',
      phoneNumber: '+442071234567',
    },
  ],
  industry: [
    {
      name: 'Software',
      isPrimary: true,
      naics: ['541511'],
      sicUs: ['7372'],
      sicUk: ['62012'],
    },
    { name: 'software', naics: ['541511'] },
    { name: 'Information Technology' },
  ],
  description: 'Acme builds anvils.',
  founded: 1998,
  type: 'Private',
  headcount: 412,
  technology: [{ name: 'Salesforce' }, { name: 'Snowflake' }],
  hiringEvent: [{ jobTitle: 'Account Executive' }],
  fundingEvent: [{ at: '2024-03-01', amount: 5_000_000 }],
  acquisitionEvent: [],
  ipoEvent: null,
};
