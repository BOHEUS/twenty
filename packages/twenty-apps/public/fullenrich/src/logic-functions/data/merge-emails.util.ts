import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { type TwentyEmails } from 'src/logic-functions/types/twenty.types';

export const mergeEmails = ({
  existingEmails,
  foundEmails,
}: {
  existingEmails: TwentyEmails | null | undefined;
  foundEmails: TwentyEmails | undefined;
}): TwentyEmails | undefined => {
  if (!isDefined(foundEmails)) {
    return undefined;
  }

  const existingPrimaryEmail = existingEmails?.primaryEmail;
  const existingAdditionalEmails = existingEmails?.additionalEmails ?? [];
  const knownEmails = new Set(
    [existingPrimaryEmail, ...existingAdditionalEmails]
      .filter(isNonEmptyString)
      .map((email) => email.toLowerCase()),
  );
  const newEmails = [
    foundEmails.primaryEmail,
    ...(foundEmails.additionalEmails ?? []),
  ].filter((email) => !knownEmails.has(email.toLowerCase()));

  if (newEmails.length === 0) {
    return undefined;
  }

  // The server clears the primary email when an update leaves it out
  const [primaryEmail, ...newAdditionalEmails] = isNonEmptyString(
    existingPrimaryEmail,
  )
    ? [existingPrimaryEmail, ...newEmails]
    : newEmails;
  const additionalEmails = [
    ...existingAdditionalEmails,
    ...newAdditionalEmails,
  ];

  return {
    primaryEmail,
    additionalEmails: additionalEmails.length > 0 ? additionalEmails : null,
  };
};
