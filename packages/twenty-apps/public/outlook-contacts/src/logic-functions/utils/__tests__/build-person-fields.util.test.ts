import { describe, expect, it } from 'vitest';

import { buildPersonFields } from 'src/logic-functions/utils/build-person-fields.util';

describe('buildPersonFields', () => {
  it('maps names, lowercased emails, the first international phone and the job title', () => {
    expect(
      buildPersonFields({
        id: 'contact-1',
        givenName: ' Ada ',
        surname: 'Lovelace',
        emailAddresses: [
          { address: 'Ada@Example.com' },
          { address: 'ada@example.com' },
          { address: 'ada@home.example' },
        ],
        mobilePhone: '(425) 555-0100',
        businessPhones: ['+44 20 7946 0958'],
        jobTitle: 'Engineer',
      }),
    ).toEqual({
      name: { firstName: 'Ada', lastName: 'Lovelace' },
      emails: {
        primaryEmail: 'ada@example.com',
        additionalEmails: ['ada@home.example'],
      },
      phones: { primaryPhoneNumber: '+44 20 7946 0958' },
      jobTitle: 'Engineer',
    });
  });

  it('falls back to the display name when given name and surname are empty', () => {
    expect(
      buildPersonFields({ id: 'contact-2', displayName: 'Acme Support' }),
    ).toEqual({ name: { firstName: 'Acme Support', lastName: '' } });
  });

  it('skips a contact with neither a name nor an email', () => {
    expect(
      buildPersonFields({ id: 'contact-3', mobilePhone: '+1 425 555 0100' }),
    ).toBeNull();
  });
});
