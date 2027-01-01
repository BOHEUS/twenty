import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import {
  FULLENRICH_BULK_ENRICH_URL,
  FULLENRICH_MAX_CONTACTS_PER_REQUEST,
  FULLENRICH_REVERSE_EMAIL_BULK_URL,
} from 'src/constants/fullenrich-api';
import { fetchTwentyCompanies } from 'src/logic-functions/data/fetch-records.util';
import { FullEnrichUnavailableError } from 'src/logic-functions/errors/fullenrich-unavailable-error';
import {
  buildEnrichmentRequest,
  buildEnrichmentRequestContact,
  buildReverseEmailEntry,
  buildReverseEmailRequest,
} from 'src/logic-functions/shared/build-enrichment-request';
import { buildWebhookUrl } from 'src/logic-functions/shared/build-webhook-url';
import {
  getFullEnrichApiKey,
  getSelectedEnrichFields,
  getSelectedRequestConstraints,
} from 'src/logic-functions/shared/get-application-variables';
import { hasAllRequestedData } from 'src/logic-functions/shared/has-all-requested-data';
import { isTransientFailure } from 'src/logic-functions/shared/is-transient-failure';
import { sendRequestToFullEnrich } from 'src/logic-functions/shared/send-request-to-fullenrich';
import { type EnrichmentRequestType } from 'src/logic-functions/types/enrich-batch-job.types';
import {
  type TwentyCompany,
  type TwentyPerson,
} from 'src/logic-functions/types/twenty.types';

export type EnrichPeopleResult = {
  submitted: number;
  enrichmentId?: string;
};

const fetchCompaniesByPersonCompanyId = async (
  people: TwentyPerson[],
): Promise<Map<string, TwentyCompany>> => {
  const companyIds = people
    .map(({ companyId }) => companyId)
    .filter(isNonEmptyString);

  const companies = await fetchTwentyCompanies(companyIds);

  return new Map(companies.map((company) => [company.id, company]));
};

// Sends at most one request: a retry after a second one failed would send, and
// possibly bill, the first one again
export const enrichPeople = async ({
  people,
  requestType,
}: {
  people: TwentyPerson[];
  requestType: EnrichmentRequestType;
}): Promise<EnrichPeopleResult> => {
  if (people.length > FULLENRICH_MAX_CONTACTS_PER_REQUEST) {
    throw new Error(
      `A batch carries ${people.length} people, more than the ${FULLENRICH_MAX_CONTACTS_PER_REQUEST} FullEnrich accepts per request.`,
    );
  }

  const apiKeyResult = getFullEnrichApiKey();
  if (!apiKeyResult.success) {
    throw new Error(apiKeyResult.error);
  }

  const webhookUrlResult = buildWebhookUrl();
  if (!webhookUrlResult.success) {
    throw new Error(webhookUrlResult.error);
  }

  const { webhookUrl } = webhookUrlResult;
  const enrichFields = getSelectedEnrichFields();
  const selectedConstraints = getSelectedRequestConstraints();
  const companiesById = await fetchCompaniesByPersonCompanyId(people);
  const getCompany = ({ companyId }: TwentyPerson) =>
    isNonEmptyString(companyId) ? companiesById.get(companyId) : undefined;

  const peopleToEnrich = people.filter(
    (person) =>
      !hasAllRequestedData({
        person,
        company: getCompany(person),
        selectedConstraints,
      }),
  );

  const buildContacts = () =>
    peopleToEnrich
      .map((person) => {
        const contact = buildEnrichmentRequestContact({
          person,
          company: getCompany(person),
          enrichFields,
        });

        if (!isDefined(contact) && !isDefined(buildReverseEmailEntry(person))) {
          console.warn(
            `Person ${person.id} has no LinkedIn URL, no full name with a company and no email, so FullEnrich cannot match it.`,
          );
        }

        return contact;
      })
      .filter(isDefined);

  const buildBulkRequest = () => {
    if (requestType === 'contact-enrichment') {
      return {
        url: FULLENRICH_BULK_ENRICH_URL,
        request: buildEnrichmentRequest({
          contacts: buildContacts(),
          webhookUrl,
        }),
      };
    }

    return {
      url: FULLENRICH_REVERSE_EMAIL_BULK_URL,
      request: buildReverseEmailRequest({
        entries: peopleToEnrich.map(buildReverseEmailEntry).filter(isDefined),
        webhookUrl,
      }),
    };
  };

  const { url, request } = buildBulkRequest();
  const submitted = request.data.length;

  if (submitted === 0) {
    return { submitted };
  }

  const sendResult = await sendRequestToFullEnrich({
    url,
    request,
    apiKey: apiKeyResult.apiKey,
  });

  if (!sendResult.success) {
    console.error(
      `FullEnrich ${requestType} request failed: ${sendResult.error}`,
    );

    throw isTransientFailure(sendResult.status)
      ? new FullEnrichUnavailableError(sendResult.error)
      : new Error(sendResult.error);
  }

  console.log(
    `FullEnrich accepted ${requestType} request for ${submitted} person(s), enrichment ${sendResult.enrichmentId ?? 'without an id'}.`,
  );

  return { submitted, enrichmentId: sendResult.enrichmentId };
};
