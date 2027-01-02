import {
  type FullEnrichCompany,
  type FullEnrichContactInfo,
  type FullEnrichProfile,
} from 'src/logic-functions/types/fullenrich.types';

export type PersonSave = {
  type: 'person';
  recordId: string;
  profile?: FullEnrichProfile;
  contactInfo?: FullEnrichContactInfo;
};

export type CompanySave = {
  type: 'company';
  recordId: string;
  company: FullEnrichCompany;
};

export type EnrichmentSave = PersonSave | CompanySave;

export type SaveEnrichmentJobPayload = {
  saves: EnrichmentSave[];
  enrichedAt: string;
  attempt: number;
};
