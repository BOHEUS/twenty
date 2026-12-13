import { isDefined } from 'twenty-sdk/utils';
import { type CoreApiClient } from 'twenty-client-sdk/core';

import { type ContactSyncCounts } from 'src/logic-functions/types/contact-sync-counts.type';
import { type ContactSyncPlan } from 'src/logic-functions/types/contact-sync-plan.type';
import { findOrCreateCompanyIds } from 'src/logic-functions/utils/find-or-create-company-ids.util';

const toErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const applyContactSyncPlan = async ({
  coreApiClient,
  plan,
}: {
  coreApiClient: CoreApiClient;
  plan: ContactSyncPlan;
}): Promise<ContactSyncCounts> => {
  const counts: ContactSyncCounts = {
    created: 0,
    updated: 0,
    unlinked: 0,
    failed: 0,
  };
  const companyIdByName = await findOrCreateCompanyIds({
    coreApiClient,
    companyNames: [...plan.peopleToCreate, ...plan.peopleToUpdate]
      .map(({ companyName }) => companyName)
      .filter(isDefined),
  });
  const toCompanyIdField = (companyName: string | null) => {
    const companyId = isDefined(companyName)
      ? companyIdByName.get(companyName)
      : undefined;

    return isDefined(companyId) ? { companyId } : {};
  };

  // One contact Twenty rejects, such as an unparsable phone, must not block
  // the rest of the folder, so records are written one at a time.
  for (const person of plan.peopleToCreate) {
    try {
      await coreApiClient.mutation({
        createPerson: {
          __args: {
            data: {
              ...person.fields,
              microsoftContactId: person.microsoftContactId,
              ...toCompanyIdField(person.companyName),
            },
          },
          id: true,
        },
      });
      counts.created++;
    } catch (error) {
      counts.failed++;
      console.warn(
        `[outlook-contacts] Could not import contact ${person.microsoftContactId}: ${toErrorMessage(error)}`,
      );
    }
  }

  for (const person of plan.peopleToUpdate) {
    try {
      await coreApiClient.mutation({
        updatePerson: {
          __args: {
            id: person.id,
            data: {
              ...person.fields,
              microsoftContactId: person.microsoftContactId,
              ...toCompanyIdField(person.companyName),
            },
          },
          id: true,
        },
      });
      counts.updated++;
    } catch (error) {
      counts.failed++;
      console.warn(
        `[outlook-contacts] Could not update person ${person.id}: ${toErrorMessage(error)}`,
      );
    }
  }

  if (plan.personIdsToUnlink.length > 0) {
    await coreApiClient.mutation({
      updatePeople: {
        __args: {
          filter: { id: { in: plan.personIdsToUnlink } },
          data: { microsoftContactId: null },
        },
        id: true,
      },
    });
    counts.unlinked += plan.personIdsToUnlink.length;
  }

  return counts;
};
