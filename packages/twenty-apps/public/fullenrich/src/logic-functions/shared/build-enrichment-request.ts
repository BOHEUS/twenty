import { isNonEmptyString } from '@sniptt/guards';

import { type FullEnrichEnrichField } from 'src/constants/application-variables';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import {
  type FullEnrichCustomProperties,
  type FullEnrichRequest,
  type FullEnrichRequestContact,
  type FullEnrichReverseEmailRequest,
} from 'src/logic-functions/types/fullenrich.types';
import {
  type FetchedTwentyCompany,
  type FetchedTwentyPerson,
} from 'src/logic-functions/types/twenty.types';

const buildCustomProperties = (
  person: FetchedTwentyPerson,
): FullEnrichCustomProperties => ({
  personId: person.id,
  ...(isNonEmptyString(person.companyId) && { companyId: person.companyId }),
});

// Only linkedin_url makes FullEnrich return the `profile` block, so a contact
// matched on name alone comes back with contact details and nothing else
export const buildEnrichmentRequestContact = ({
  person,
  company,
  enrichFields,
}: {
  person: FetchedTwentyPerson;
  company?: FetchedTwentyCompany;
  enrichFields: FullEnrichEnrichField[];
}): FullEnrichRequestContact | undefined => {
  const linkedinUrl = person.linkedinLink?.primaryLinkUrl?.trim();
  const firstName = person.name?.firstName?.trim();
  const lastName = person.name?.lastName?.trim();
  const domain = sanitizeDomain(company?.domainName?.primaryLinkUrl);
  const companyName = company?.name?.trim();

  const isMatchable =
    isNonEmptyString(linkedinUrl) ||
    (isNonEmptyString(firstName) &&
      isNonEmptyString(lastName) &&
      (isNonEmptyString(domain) || isNonEmptyString(companyName)));

  if (!isMatchable) {
    return undefined;
  }

  return {
    ...(isNonEmptyString(linkedinUrl) && { linkedin_url: linkedinUrl }),
    ...(isNonEmptyString(firstName) && { first_name: firstName }),
    ...(isNonEmptyString(lastName) && { last_name: lastName }),
    ...(isNonEmptyString(domain) && { domain }),
    ...(isNonEmptyString(companyName) && { company_name: companyName }),
    enrich_fields: enrichFields,
    custom: buildCustomProperties(person),
  };
};

// The name is what identifies the batch in the FullEnrich dashboard
const buildRequestName = (contacts: FullEnrichRequestContact[]): string => {
  if (contacts.length > 1) {
    return `${contacts.length} contacts`;
  }

  const [contact] = contacts;
  const fullName = [contact?.first_name, contact?.last_name]
    .filter(isNonEmptyString)
    .join(' ');

  return isNonEmptyString(fullName)
    ? fullName
    : (contact?.linkedin_url ?? '1 contact');
};

// contact enrichment only returns a profile for a LinkedIn URL, so a person
// without one but with an email gets their profile from reverse email lookup
export const buildReverseEmailEntry = (
  person: FetchedTwentyPerson,
): FullEnrichReverseEmailRequest['data'][number] | undefined => {
  const email = person.emails?.primaryEmail?.trim();

  if (
    isNonEmptyString(person.linkedinLink?.primaryLinkUrl?.trim()) ||
    !isNonEmptyString(email)
  ) {
    return undefined;
  }

  return { email, custom: buildCustomProperties(person) };
};

export const buildReverseEmailRequest = ({
  entries,
  webhookUrl,
}: {
  entries: FullEnrichReverseEmailRequest['data'];
  webhookUrl: string;
}): FullEnrichReverseEmailRequest => ({
  name: `Twenty reverse email lookup - ${entries.length > 1 ? `${entries.length} emails` : entries[0]?.email}`,
  webhook_url: webhookUrl,
  data: entries,
});

export const buildEnrichmentRequest = ({
  contacts,
  webhookUrl,
}: {
  contacts: FullEnrichRequestContact[];
  webhookUrl: string;
}): FullEnrichRequest => ({
  name: `Twenty contact enrichment - ${buildRequestName(contacts)}`,
  webhook_url: webhookUrl,
  data: contacts,
});
