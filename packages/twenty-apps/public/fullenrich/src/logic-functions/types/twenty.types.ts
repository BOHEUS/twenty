import {
  type FullEnrichEducation,
  type FullEnrichJobPosition,
  type FullEnrichLanguage,
  type FullEnrichOfficeAddress,
} from 'src/logic-functions/types/fullenrich.types';

export type TwentyLinks = {
  primaryLinkLabel: string;
  primaryLinkUrl: string;
};

export type TwentyAddress = {
  addressStreet1: string;
  addressStreet2: string;
  addressCity: string;
  addressState: string;
  addressPostcode: string;
  addressCountry: string;
};

export const HEADCOUNT_RANGE_BY_FULLENRICH_VALUE = {
  '1-10': 'ONE_TO_TEN',
  '11-50': 'ELEVEN_TO_FIFTY',
  '51-200': 'FIFTY_ONE_TO_TWO_HUNDRED',
  '201-500': 'TWO_HUNDRED_ONE_TO_FIVE_HUNDRED',
  '501-1000': 'FIVE_HUNDRED_ONE_TO_ONE_THOUSAND',
  '1001-5000': 'ONE_THOUSAND_ONE_TO_FIVE_THOUSAND',
  '5001-10000': 'FIVE_THOUSAND_ONE_TO_TEN_THOUSAND',
  '10001+': 'TEN_THOUSAND_ONE_PLUS',
} as const;

export type HeadcountRange =
  (typeof HEADCOUNT_RANGE_BY_FULLENRICH_VALUE)[keyof typeof HEADCOUNT_RANGE_BY_FULLENRICH_VALUE];

export const COMPANY_TYPES = [
  'PRIVATELY_HELD',
  'PUBLIC_COMPANY',
  'PARTNERSHIP',
  'NONPROFIT',
  'EDUCATIONAL',
  'GOVERNMENT_AGENCY',
  'SELF_OWNED',
  'SELF_EMPLOYED',
] as const;

export type CompanyType = (typeof COMPANY_TYPES)[number];

export const SENIORITIES = [
  'OWNER',
  'FOUNDER',
  'C_LEVEL',
  'PARTNER',
  'VP',
  'HEAD',
  'DIRECTOR',
  'MANAGER',
  'SENIOR',
] as const;

export type Seniority = (typeof SENIORITIES)[number];

// Standard Twenty fields first, then the fields this app adds. App fields carry
// a fullEnrich prefix so they cannot collide with another enrichment app's.
export type TwentyCompany = {
  id: string;
  name: string;
  domainName: TwentyLinks;
  linkedinLink: TwentyLinks;
  address: TwentyAddress;
  fullEnrichDescription: string | null;
  fullEnrichYearFounded: number | null;
  fullEnrichHeadcount: number | null;
  fullEnrichHeadcountRange: HeadcountRange | null;
  fullEnrichCompanyType: CompanyType | null;
  fullEnrichIndustry: string | null;
  fullEnrichRevenueRange: string | null;
  fullEnrichSpecialties: string[] | null;
  fullEnrichLogo: TwentyLinks | null;
  fullEnrichOfficeLocations: FullEnrichOfficeAddress[] | null;
  fullEnrichLinkedinFollowerCount: number | null;
  fullEnrichCompanyId: string | null;
  fullEnrichEnrichedAt: string | null;
};

export type TwentyEmails = {
  primaryEmail: string;
  additionalEmails: string[] | null;
};

export type TwentyAdditionalPhone = {
  number: string;
  callingCode: string;
  countryCode: string;
};

export type TwentyPhones = {
  primaryPhoneNumber: string;
  primaryPhoneCallingCode: string;
  primaryPhoneCountryCode: string;
  additionalPhones: TwentyAdditionalPhone[] | null;
};

export type TwentyPerson = {
  id: string;
  name: {
    firstName: string;
    lastName: string;
  };
  emails: TwentyEmails;
  phones: TwentyPhones;
  linkedinLink: TwentyLinks;
  jobTitle: string;
  companyId: string | null;
  fullEnrichHeadline: string | null;
  fullEnrichAbout: string | null;
  fullEnrichLocation: TwentyAddress | null;
  fullEnrichSkills: string[] | null;
  fullEnrichLanguages: FullEnrichLanguage[] | null;
  fullEnrichEducations: FullEnrichEducation[] | null;
  fullEnrichSeniority: Seniority | null;
  fullEnrichJobFunction: string | null;
  fullEnrichJobSubFunction: string | null;
  fullEnrichEmploymentHistory: FullEnrichJobPosition[] | null;
  fullEnrichCurrentRoleStartedAt: string | null;
  fullEnrichLinkedinConnectionCount: number | null;
  fullEnrichPersonId: string | null;
  fullEnrichEnrichedAt: string | null;
};

export type TwentyCompanyUpdate = Partial<Omit<TwentyCompany, 'id'>>;

export type TwentyPersonUpdate = Partial<
  Omit<TwentyPerson, 'id' | 'phones'> & { phones: Partial<TwentyPhones> }
>;

export type ExistingTwentyCompany = Pick<
  TwentyCompany,
  'name' | 'domainName' | 'linkedinLink' | 'address'
>;

export type ExistingTwentyPerson = Pick<
  TwentyPerson,
  'name' | 'emails' | 'phones' | 'linkedinLink' | 'jobTitle'
>;

export type FetchedTwentyCompany = ExistingTwentyCompany &
  Pick<TwentyCompany, 'id' | 'fullEnrichHeadcount'>;

export type FetchedTwentyPerson = ExistingTwentyPerson &
  Pick<
    TwentyPerson,
    'id' | 'companyId' | 'fullEnrichAbout' | 'fullEnrichLocation'
  >;
