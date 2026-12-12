import { describe, expect, it } from 'vitest';

import { COGNISM_PERSON_DATA_MOCK } from 'src/logic-functions/__mocks__/cognism-person-data.mock';
import { mapPerson } from 'src/logic-functions/utils/map-person';

describe('mapPerson', () => {
  it('maps standard fields, putting the direct dial first and mobiles by rank', () => {
    const { standard } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(standard.name).toEqual({ firstName: 'Jane', lastName: 'Doe' });
    expect(standard.emails).toEqual({
      primaryEmail: 'jane.doe@acme.com',
      additionalEmails: null,
    });
    expect(standard.phones).toMatchObject({
      primaryPhoneNumber: '+442071234567',
      additionalPhones: [
        { number: '+441234567890', countryCode: '', callingCode: '' },
        { number: '+441234567891', countryCode: '', callingCode: '' },
      ],
    });
    expect(standard.jobTitle).toBe('Chief Executive Officer');
    expect(standard.linkedinLink).toMatchObject({
      primaryLinkUrl: 'https://linkedin.com/in/janedoe',
    });
  });

  it('maps identifiers and select fields', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismId).toBe('cognism-contact-1');
    expect(cognism.cognismRedeemId).toBe('redeem-contact-1');
    expect(cognism.cognismManagementLevel).toBe('C_LEVEL');
    expect(cognism.cognismEmailQuality).toBe('HIGH');
  });

  it('maps departments onto job functions, dropping unknown ones', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismJobFunction).toEqual(['SALES', 'MARKETING']);
  });

  it('dedupes skills and passes raw json through', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismSkills).toEqual(['leadership', 'strategy']);
    expect(cognism.cognismPreviousAccounts).toEqual([
      { companyName: 'Globex' },
    ]);
    expect(cognism.cognismEducation).toEqual([
      { school: 'Imperial College London' },
    ]);
  });

  it('keeps phone quality and do-not-call flags as raw json', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismPhoneNumbers).toEqual([
      {
        number: '+442071234567',
        quality: 'MEDIUM',
        dncType: null,
        dncCountry: null,
      },
      { rank: 1, number: '+441234567890', quality: 'HIGH', dncType: null },
      { rank: 2, number: '+441234567891', quality: null, dncType: 'TPS' },
    ]);
  });

  it('turns single events into lists and takes the start date from the join event', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismPositionStartDate).toBe('2021-06-01T00:00:00.000Z');
    expect(cognism.cognismJobJoinEvent).toEqual([
      { at: '2021-06-01', jobTitle: 'Chief Executive Officer' },
    ]);
    expect(cognism.cognismJobTransitionEvent).toEqual([
      { at: '2021-06-01', titleFrom: 'COO', titleTo: 'Chief Executive Officer' },
    ]);
    expect('cognismJobLeaveEvent' in cognism).toBe(false);
  });

  it('stores city, state and country as the location', () => {
    const { cognism } = mapPerson(COGNISM_PERSON_DATA_MOCK);

    expect(cognism.cognismLocation).toMatchObject({
      addressCity: 'London',
      addressState: 'Greater London',
      addressCountry: 'United Kingdom',
    });
  });
});
