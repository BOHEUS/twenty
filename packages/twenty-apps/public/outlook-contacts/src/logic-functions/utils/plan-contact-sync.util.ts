import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { type ContactSyncPlan } from 'src/logic-functions/types/contact-sync-plan.type';
import { type GraphContact } from 'src/logic-functions/types/graph-contact.type';
import { type ExistingPerson } from 'src/logic-functions/types/existing-person.type';
import { buildPersonFields } from 'src/logic-functions/utils/build-person-fields.util';

export const planContactSync = ({
  contacts,
  existingPeople,
}: {
  contacts: GraphContact[];
  existingPeople: ExistingPerson[];
}): ContactSyncPlan => {
  const personByMicrosoftContactId = new Map<string, ExistingPerson>();
  const personByPrimaryEmail = new Map<string, ExistingPerson>();

  for (const person of existingPeople) {
    if (isNonEmptyString(person.microsoftContactId)) {
      personByMicrosoftContactId.set(person.microsoftContactId, person);
    }

    if (isNonEmptyString(person.primaryEmail)) {
      personByPrimaryEmail.set(person.primaryEmail, person);
    }
  }

  const plan: ContactSyncPlan = {
    peopleToCreate: [],
    peopleToUpdate: [],
    personIdsToUnlink: [],
  };
  const claimedPersonIds = new Set<string>();
  const claimedNewEmails = new Set<string>();

  for (const contact of contacts) {
    const linkedPerson = personByMicrosoftContactId.get(contact.id);

    if (isDefined(contact['@removed'])) {
      if (isDefined(linkedPerson)) {
        plan.personIdsToUnlink.push(linkedPerson.id);
      }

      continue;
    }

    const fields = buildPersonFields(contact);

    if (!isDefined(fields)) {
      continue;
    }

    const trimmedCompanyName = contact.companyName?.trim();
    const companyName = isNonEmptyString(trimmedCompanyName)
      ? trimmedCompanyName
      : null;
    const emailMatchedPerson = isDefined(fields.emails)
      ? personByPrimaryEmail.get(fields.emails.primaryEmail)
      : undefined;
    // A person already linked to another Outlook contact, such as a teammate's
    // copy of the same contact, is left to that link.
    const personToUpdate =
      linkedPerson ??
      (isDefined(emailMatchedPerson) &&
      !isNonEmptyString(emailMatchedPerson.microsoftContactId)
        ? emailMatchedPerson
        : undefined);

    if (isDefined(emailMatchedPerson) && !isDefined(personToUpdate)) {
      continue;
    }

    if (!isDefined(personToUpdate)) {
      const primaryEmail = fields.emails?.primaryEmail;

      if (isDefined(primaryEmail)) {
        if (claimedNewEmails.has(primaryEmail)) {
          continue;
        }

        claimedNewEmails.add(primaryEmail);
      }

      plan.peopleToCreate.push({
        microsoftContactId: contact.id,
        fields,
        companyName,
      });

      continue;
    }

    if (claimedPersonIds.has(personToUpdate.id)) {
      continue;
    }

    claimedPersonIds.add(personToUpdate.id);

    const { emails: _emails, ...fieldsWithoutEmails } = fields;

    plan.peopleToUpdate.push({
      id: personToUpdate.id,
      microsoftContactId: contact.id,
      fields: fieldsWithoutEmails,
      companyName: isDefined(personToUpdate.companyId) ? null : companyName,
    });
  }

  return plan;
};
