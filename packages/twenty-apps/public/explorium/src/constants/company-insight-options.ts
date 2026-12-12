import { type ExploriumCompanyInsight } from 'src/types/explorium-company-insight';

export const COMPANY_INSIGHT_OPTIONS: {
  label: string;
  value: ExploriumCompanyInsight;
}[] = [
  { label: 'Technographics', value: 'technographics' },
  { label: 'Funding and acquisitions', value: 'funding_and_acquisition' },
];
