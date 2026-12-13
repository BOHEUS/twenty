import { isNonEmptyString } from '@sniptt/guards';
import { type CoreApiClient } from 'twenty-client-sdk/core';

import { type GraphContact } from 'src/logic-functions/types/graph-contact.type';
import { type ContactSyncCounts } from 'src/logic-functions/types/contact-sync-counts.type';
import { applyContactSyncPlan } from 'src/logic-functions/utils/apply-contact-sync-plan.util';
import { fetchMicrosoftGraphJsonOrThrow } from 'src/logic-functions/utils/fetch-microsoft-graph-json-or-throw.util';
import { findExistingPeople } from 'src/logic-functions/utils/find-existing-people.util';
import { planContactSync } from 'src/logic-functions/utils/plan-contact-sync.util';

type ContactDeltaPage = {
  value: GraphContact[];
  '@odata.nextLink'?: string;
  '@odata.deltaLink'?: string;
};

export const syncContactDeltaPagesOrThrow = async ({
  coreApiClient,
  accessToken,
  startUrl,
}: {
  coreApiClient: CoreApiClient;
  accessToken: string;
  startUrl: string;
}): Promise<{ deltaLink: string; counts: ContactSyncCounts }> => {
  const counts: ContactSyncCounts = {
    created: 0,
    updated: 0,
    unlinked: 0,
    failed: 0,
  };
  let url = startUrl;

  while (true) {
    const page = await fetchMicrosoftGraphJsonOrThrow<ContactDeltaPage>({
      url,
      accessToken,
    });
    const plan = planContactSync({
      contacts: page.value,
      existingPeople: await findExistingPeople({
        coreApiClient,
        contacts: page.value,
      }),
    });
    const pageCounts = await applyContactSyncPlan({ coreApiClient, plan });

    counts.created += pageCounts.created;
    counts.updated += pageCounts.updated;
    counts.unlinked += pageCounts.unlinked;
    counts.failed += pageCounts.failed;

    const nextLink = page['@odata.nextLink'];

    if (isNonEmptyString(nextLink)) {
      url = nextLink;

      continue;
    }

    const deltaLink = page['@odata.deltaLink'];

    if (!isNonEmptyString(deltaLink)) {
      throw new Error('Microsoft Graph returned no delta link for contacts');
    }

    return { deltaLink, counts };
  }
};
