import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';

export const COGNISM_PERSON_DATA_MOCK: CognismPersonData = {
  match: { status: 'MATCHED', score: 92 },
  uuid: 'cognism-contact-1',
  redeemUuid: 'redeem-contact-1',
  firstName: 'jane',
  lastName: 'doe',
  name: 'Jane Doe',
  title: 'Chief Executive Officer',
  linkedin: 'https://linkedin.com/in/janedoe',
  companyName: 'Acme',
  country: 'United Kingdom',
  state: 'Greater London',
  city: 'London',
  demographics: {
    seniority: 'C-Level',
    department: ['Sales', 'Marketing', 'Interplanetary Logistics'],
    isCxo: true,
  },
  contacts: {
    email: { handle: 'jane.doe@acme.com', quality: 'HIGH' },
    directPhone: {
      number: '+442071234567',
      quality: 'MEDIUM',
      dncType: null,
      dncCountry: null,
    },
    mobilePhone: [
      { rank: 2, number: '+441234567891', quality: null, dncType: 'TPS' },
      { rank: 1, number: '+441234567890', quality: 'HIGH', dncType: null },
    ],
  },
  skill: ['leadership', 'Leadership', 'strategy'],
  education: [{ school: 'Imperial College London' }],
  pastCompany: [{ companyName: 'Globex' }],
  jobJoinEvent: { at: '2021-06-01', jobTitle: 'Chief Executive Officer' },
  jobLeaveEvent: null,
  jobTransitionEvent: {
    at: '2021-06-01',
    titleFrom: 'COO',
    titleTo: 'Chief Executive Officer',
  },
};
