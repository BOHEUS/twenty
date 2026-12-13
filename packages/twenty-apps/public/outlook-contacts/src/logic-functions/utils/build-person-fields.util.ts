import { isNonEmptyString } from '@sniptt/guards';

import { type GraphContact } from 'src/logic-functions/types/graph-contact.type';
import { type PersonFields } from 'src/logic-functions/types/person-fields.type';
import { getContactEmails } from 'src/logic-functions/utils/get-contact-emails.util';

// Twenty rejects a phone it cannot parse, and Outlook stores numbers as free
// text, so only numbers written with an international prefix are imported.
const INTERNATIONAL_PHONE_NUMBER_PATTERN = /^\+[\d\s().-]{6,}$/;

const trimToEmpty = (value: string | null | undefined): string =>
  value?.trim() ?? '';

const buildName = (contact: GraphContact): PersonFields['name'] => {
  const firstName = trimToEmpty(contact.givenName);
  const lastName = trimToEmpty(contact.surname);

  if (isNonEmptyString(firstName) || isNonEmptyString(lastName)) {
    return { firstName, lastName };
  }

  return { firstName: trimToEmpty(contact.displayName), lastName: '' };
};

export const buildPersonFields = (
  contact: GraphContact,
): PersonFields | null => {
  const name = buildName(contact);
  const [primaryEmail, ...additionalEmails] = getContactEmails(contact);

  if (
    !isNonEmptyString(name.firstName) &&
    !isNonEmptyString(name.lastName) &&
    !isNonEmptyString(primaryEmail)
  ) {
    return null;
  }

  const primaryPhoneNumber = [
    contact.mobilePhone,
    ...(contact.businessPhones ?? []),
  ]
    .map(trimToEmpty)
    .find((phoneNumber) =>
      INTERNATIONAL_PHONE_NUMBER_PATTERN.test(phoneNumber),
    );
  const jobTitle = trimToEmpty(contact.jobTitle);

  return {
    name,
    ...(isNonEmptyString(primaryEmail)
      ? { emails: { primaryEmail, additionalEmails } }
      : {}),
    ...(isNonEmptyString(primaryPhoneNumber)
      ? { phones: { primaryPhoneNumber } }
      : {}),
    ...(isNonEmptyString(jobTitle) ? { jobTitle } : {}),
  };
};
