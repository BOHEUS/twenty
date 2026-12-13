import { describe, expect, it } from 'vitest';

import { planContactSync } from 'src/logic-functions/utils/plan-contact-sync.util';

const adaContact = {
  id: 'contact-ada',
  givenName: 'Ada',
  surname: 'Lovelace',
  emailAddresses: [{ address: 'ada@example.com' }],
  companyName: 'Analytical Engines',
};

describe('planContactSync', () => {
  it('creates a person for a new contact', () => {
    expect(
      planContactSync({ contacts: [adaContact], existingPeople: [] }),
    ).toEqual({
      peopleToCreate: [
        {
          microsoftContactId: 'contact-ada',
          fields: {
            name: { firstName: 'Ada', lastName: 'Lovelace' },
            emails: { primaryEmail: 'ada@example.com', additionalEmails: [] },
          },
          companyName: 'Analytical Engines',
        },
      ],
      peopleToUpdate: [],
      personIdsToUnlink: [],
    });
  });

  it('links an unlinked person with the same primary email instead of creating a duplicate', () => {
    const plan = planContactSync({
      contacts: [adaContact],
      existingPeople: [
        {
          id: 'person-ada',
          microsoftContactId: null,
          primaryEmail: 'ada@example.com',
          companyId: 'company-1',
        },
      ],
    });

    expect(plan.peopleToCreate).toEqual([]);
    expect(plan.peopleToUpdate).toEqual([
      {
        id: 'person-ada',
        microsoftContactId: 'contact-ada',
        fields: { name: { firstName: 'Ada', lastName: 'Lovelace' } },
        companyName: null,
      },
    ]);
  });

  it('leaves a person linked to another Outlook contact untouched', () => {
    expect(
      planContactSync({
        contacts: [adaContact],
        existingPeople: [
          {
            id: 'person-ada',
            microsoftContactId: 'contact-of-a-teammate',
            primaryEmail: 'ada@example.com',
            companyId: null,
          },
        ],
      }),
    ).toEqual({
      peopleToCreate: [],
      peopleToUpdate: [],
      personIdsToUnlink: [],
    });
  });

  it('creates one person when two new contacts share a primary email', () => {
    const plan = planContactSync({
      contacts: [adaContact, { ...adaContact, id: 'contact-ada-copy' }],
      existingPeople: [],
    });

    expect(
      plan.peopleToCreate.map(({ microsoftContactId }) => microsoftContactId),
    ).toEqual(['contact-ada']);
  });

  it('unlinks the person of a removed contact without deleting it', () => {
    expect(
      planContactSync({
        contacts: [{ id: 'contact-ada', '@removed': { reason: 'deleted' } }],
        existingPeople: [
          {
            id: 'person-ada',
            microsoftContactId: 'contact-ada',
            primaryEmail: 'ada@example.com',
            companyId: null,
          },
        ],
      }).personIdsToUnlink,
    ).toEqual(['person-ada']);
  });
});
