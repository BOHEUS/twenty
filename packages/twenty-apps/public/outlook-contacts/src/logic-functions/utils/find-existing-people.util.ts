import { type CoreApiClient } from 'twenty-client-sdk/core';

import { type GraphContact } from 'src/logic-functions/types/graph-contact.type';
import { type ExistingPerson } from 'src/logic-functions/types/existing-person.type';
import { getContactEmails } from 'src/logic-functions/utils/get-contact-emails.util';

type PersonNode = {
  id: string;
  microsoftContactId?: string | null;
  emails?: { primaryEmail?: string | null } | null;
  companyId?: string | null;
};

export const findExistingPeople = async ({
  coreApiClient,
  contacts,
}: {
  coreApiClient: CoreApiClient;
  contacts: GraphContact[];
}): Promise<ExistingPerson[]> => {
  const microsoftContactIds = contacts.map(({ id }) => id);
  const primaryEmails = contacts.flatMap((contact) =>
    getContactEmails(contact).slice(0, 1),
  );

  if (microsoftContactIds.length === 0) {
    return [];
  }

  const result = (await coreApiClient.query({
    people: {
      __args: {
        filter: {
          or: [
            { microsoftContactId: { in: microsoftContactIds } },
            ...(primaryEmails.length > 0
              ? [{ emails: { primaryEmail: { in: primaryEmails } } }]
              : []),
          ],
        },
        first: microsoftContactIds.length + primaryEmails.length,
      },
      edges: {
        node: {
          id: true,
          microsoftContactId: true,
          emails: { primaryEmail: true },
          companyId: true,
        },
      },
    },
  })) as { people?: { edges?: { node: PersonNode }[] } };

  return (result.people?.edges ?? []).map(({ node }) => ({
    id: node.id,
    microsoftContactId: node.microsoftContactId ?? null,
    primaryEmail: node.emails?.primaryEmail ?? null,
    companyId: node.companyId ?? null,
  }));
};
