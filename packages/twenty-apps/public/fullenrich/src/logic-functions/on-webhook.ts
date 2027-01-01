import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';
import { isDefined } from 'twenty-sdk/utils';

import { FULLENRICH_SIGNATURE_HEADER } from 'src/constants/fullenrich-api';
import { WEBHOOK_FUNCTION_PATH } from 'src/constants/universal-identifiers';
import { buildTwentyCompany } from 'src/logic-functions/data/build-twenty-company.util';
import { buildTwentyPerson } from 'src/logic-functions/data/build-twenty-person.util';
import {
  fetchTwentyCompanies,
  fetchTwentyPeople,
} from 'src/logic-functions/data/fetch-records.util';
import { hasEnrichmentData } from 'src/logic-functions/data/has-enrichment-data.util';
import {
  updateCompanyInTwenty,
  updatePersonInTwenty,
} from 'src/logic-functions/data/update-records.util';
import { getFullEnrichApiKey } from 'src/logic-functions/shared/get-application-variables';
import { verifyWebhookSignature } from 'src/logic-functions/shared/verify-webhook-signature';
import { sanitizeDomain } from 'src/logic-functions/utils/sanitize-domain.util';
import { type FullEnrichWebhookPayload } from 'src/logic-functions/types/fullenrich.types';
import { type TwentyCompany } from 'src/logic-functions/types/twenty.types';

type WebhookResult = {
  updatedPeople: number;
  updatedCompanies: number;
  failedUpdates: number;
};

const isSameCompany = ({
  linkedCompany,
  returnedDomain,
  returnedName,
}: {
  linkedCompany: TwentyCompany;
  returnedDomain: string | undefined;
  returnedName: string | undefined;
}): boolean => {
  const linkedDomain = sanitizeDomain(linkedCompany.domainName?.primaryLinkUrl);
  const enrichedDomain = sanitizeDomain(returnedDomain);

  if (isNonEmptyString(linkedDomain) && isNonEmptyString(enrichedDomain)) {
    return linkedDomain === enrichedDomain;
  }

  return (
    isNonEmptyString(linkedCompany.name) &&
    isNonEmptyString(returnedName) &&
    linkedCompany.name.trim().toLowerCase() ===
      returnedName.trim().toLowerCase()
  );
};

// FullEnrich redelivers a webhook that is not answered with a 2xx status
const rejectWebhook = ({
  error,
  status,
}: {
  error: string;
  status: number;
}): Response => {
  console.error(`FullEnrich webhook rejected: ${error}`);

  return new Response({ error }, { status });
};

const tryUpdate = async ({
  label,
  update,
}: {
  label: string;
  update: () => Promise<void>;
}): Promise<boolean> => {
  try {
    await update();

    return true;
  } catch (error) {
    console.error(
      `Failed to update ${label}: ${error instanceof Error ? error.message : String(error)}`,
    );

    return false;
  }
};

const handler = async (
  event: RoutePayload<FullEnrichWebhookPayload>,
): Promise<WebhookResult | Response> => {
  console.log('FullEnrich webhook received.');

  const apiKeyResult = getFullEnrichApiKey();

  if (!apiKeyResult.success) {
    return rejectWebhook({ error: apiKeyResult.error, status: 500 });
  }

  const { rawBody } = event;

  if (!isDefined(rawBody)) {
    return rejectWebhook({
      error:
        'Invalid webhook signature: raw request body was not forwarded by the server, cannot verify HMAC',
      status: 500,
    });
  }

  const signatureCheck = verifyWebhookSignature({
    rawBody,
    signatureHeader: event.headers[FULLENRICH_SIGNATURE_HEADER],
    apiKey: apiKeyResult.apiKey,
  });

  if (!signatureCheck.valid) {
    return rejectWebhook({
      error: `Invalid webhook signature: ${signatureCheck.error}`,
      status: 401,
    });
  }

  const body = event.body;

  if (!isDefined(body) || !isDefined(body.data)) {
    return rejectWebhook({
      error: 'Webhook payload carried no enrichment data',
      status: 400,
    });
  }

  console.log(
    `FullEnrich enrichment ${body.id} arrived with status ${body.status}: ${body.data.length} record(s), ${body.cost?.credits ?? 'unknown'} credit(s) used.`,
  );

  // Fetched in bulk rather than per record: a batch webhook carries up to 100
  const [people, linkedCompanies] = await Promise.all([
    fetchTwentyPeople(
      body.data.map(({ custom }) => custom?.personId).filter(isNonEmptyString),
    ),
    fetchTwentyCompanies(
      body.data.map(({ custom }) => custom?.companyId).filter(isNonEmptyString),
    ),
  ]);
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const linkedCompaniesById = new Map(
    linkedCompanies.map((company) => [company.id, company]),
  );

  const client = new CoreApiClient();
  const enrichedAt = new Date().toISOString();
  let updatedPeople = 0;
  let updatedCompanies = 0;
  let failedUpdates = 0;
  let peopleWithoutData = 0;

  for (const record of body.data) {
    const { custom, contact_info: contactInfo, profile } = record;

    if (!isNonEmptyString(custom?.personId)) {
      console.warn('Skipping FullEnrich record without a Twenty person id.');
      continue;
    }

    if (!hasEnrichmentData(record)) {
      peopleWithoutData += 1;
      continue;
    }

    const existingPerson = peopleById.get(custom.personId);

    if (!isDefined(existingPerson)) {
      console.warn(`Person ${custom.personId} not found.`);
      continue;
    }

    const isPersonUpdated = await tryUpdate({
      label: `person ${existingPerson.id}`,
      update: () =>
        updatePersonInTwenty({
          personId: existingPerson.id,
          updateData: buildTwentyPerson({
            existingPerson,
            profile,
            contactInfo,
            enrichedAt,
          }),
          client,
        }),
    });

    if (isPersonUpdated) {
      updatedPeople += 1;
    } else {
      failedUpdates += 1;
    }

    const enrichedCompany = profile?.employment?.current?.company;

    if (!isNonEmptyString(custom.companyId) || !isDefined(enrichedCompany)) {
      continue;
    }

    const linkedCompany = linkedCompaniesById.get(custom.companyId);

    if (!isDefined(linkedCompany)) {
      console.warn(`Company ${custom.companyId} not found.`);
      continue;
    }

    if (
      !isSameCompany({
        linkedCompany,
        returnedDomain: enrichedCompany.domain ?? enrichedCompany.website,
        returnedName: enrichedCompany.name,
      })
    ) {
      console.warn(
        `Skipping company ${custom.companyId}: FullEnrich returned "${enrichedCompany.name}" as the current employer of person ${custom.personId}.`,
      );
      continue;
    }

    const isCompanyUpdated = await tryUpdate({
      label: `company ${linkedCompany.id}`,
      update: () =>
        updateCompanyInTwenty({
          companyId: linkedCompany.id,
          updateData: buildTwentyCompany({
            existingCompany: linkedCompany,
            company: enrichedCompany,
            enrichedAt,
          }),
          client,
        }),
    });

    if (isCompanyUpdated) {
      updatedCompanies += 1;
    } else {
      failedUpdates += 1;
    }
  }

  console.log(
    `FullEnrich enrichment ${body.id} processed: ${updatedPeople} person(s) and ${updatedCompanies} company(ies) updated, ${failedUpdates} update(s) failed, ${peopleWithoutData} person(s) came back without data.`,
  );

  // Nothing could be written, which points at an outage rather than at one bad
  // record, so the delivery is worth repeating
  if (failedUpdates > 0 && updatedPeople + updatedCompanies === 0) {
    return rejectWebhook({
      error: `All ${failedUpdates} update(s) failed`,
      status: 500,
    });
  }

  return { updatedPeople, updatedCompanies, failedUpdates };
};

export default defineLogicFunction({
  universalIdentifier: '8672b95c-949c-421a-9aa8-085ddea5bb2f',
  name: 'on-webhook',
  description: 'Writes FullEnrich enrichment results back onto Twenty records',
  timeoutSeconds: 900,
  handler,
  httpRouteTriggerSettings: {
    path: WEBHOOK_FUNCTION_PATH,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [FULLENRICH_SIGNATURE_HEADER],
  },
});
