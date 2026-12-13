import { isNonEmptyString } from '@sniptt/guards';

import { type GraphContact } from 'src/logic-functions/types/graph-contact.type';

export const getContactEmails = (contact: GraphContact): string[] => [
  ...new Set(
    (contact.emailAddresses ?? [])
      .map(({ address }) => (address?.trim() ?? '').toLowerCase())
      .filter(isNonEmptyString),
  ),
];
