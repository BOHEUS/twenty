import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';
import { reportConnectionAuthFailure } from 'twenty-sdk/logic-function';

import { APOLLO_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIERS } from 'src/constants/universal-identifiers';
import { toJsonObject } from 'src/logic-functions/data/to-json';
import { toText } from 'src/logic-functions/data/to-text';
import { type ApolloRecord } from 'src/logic-functions/types/apollo-record.type';
import { callApolloApi } from 'src/logic-functions/utils/call-apollo-api';
import {
  enqueuePhoneCollection,
  PHONE_COLLECTION_MAX_ATTEMPTS,
  type PhoneCollectionPayload,
} from 'src/logic-functions/utils/enqueue-phone-collection';
import { findApolloConnection } from 'src/logic-functions/utils/find-apollo-connection';
import {
  buildPhones,
  readPhoneNumbers,
} from 'src/logic-functions/utils/map-person';
import { updatePersonRecord } from 'src/logic-functions/utils/update-person-record';

type CollectPhoneNumbersResult =
  | { status: 'pending'; attempt: number }
  | { status: 'collected'; updatedPeople: number }
  | { status: 'failed'; message: string };

const readPeople = (response: ApolloRecord): ApolloRecord[] => {
  const people = Array.isArray(response.people)
    ? response.people
    : toJsonObject(response.data)?.people;

  return (Array.isArray(people) ? people : [])
    .map((person) => toJsonObject(person))
    .filter((person): person is ApolloRecord => person !== undefined);
};

const findPersonIdsByApolloId = async ({
  client,
  apolloIds,
}: {
  client: CoreApiClient;
  apolloIds: string[];
}): Promise<Map<string, string[]>> => {
  const result = await client.query({
    people: {
      __args: { filter: { apolloId: { in: apolloIds } }, first: 200 },
      edges: { node: { id: true, apolloId: true } },
    },
  });
  const edges: { node?: { id?: string; apolloId?: string | null } }[] =
    result?.people?.edges ?? [];
  const personIdsByApolloId = new Map<string, string[]>();

  for (const { node } of edges) {
    if (isNonEmptyString(node?.id) && isNonEmptyString(node?.apolloId)) {
      personIdsByApolloId.set(node.apolloId, [
        ...(personIdsByApolloId.get(node.apolloId) ?? []),
        node.id,
      ]);
    }
  }

  return personIdsByApolloId;
};

export const handler = async (
  payload: PhoneCollectionPayload,
): Promise<CollectPhoneNumbersResult> => {
  const connection = await findApolloConnection({
    userWorkspaceId: payload.userWorkspaceId,
  });

  if (connection === null) {
    return { status: 'failed', message: 'Apollo is no longer connected.' };
  }

  const result = await callApolloApi({
    path: `/webhook_result/${encodeURIComponent(payload.requestId)}`,
    method: 'GET',
    accessToken: connection.accessToken,
  });

  if (!result.success) {
    if (result.isAuthFailure) {
      await reportConnectionAuthFailure({
        connectionId: connection.id,
        reason: 'Apollo rejected the access token.',
      }).catch(() => undefined);
    }

    return { status: 'failed', message: result.error };
  }

  const people = readPeople(result.data);

  if (
    people.length === 0 &&
    toText(result.data.status) !== 'completed' &&
    payload.attempt < PHONE_COLLECTION_MAX_ATTEMPTS
  ) {
    await enqueuePhoneCollection({
      requestId: payload.requestId,
      userWorkspaceId: payload.userWorkspaceId,
      attempt: payload.attempt + 1,
    });

    return { status: 'pending', attempt: payload.attempt };
  }

  const peopleWithPhones = people.filter(
    (person) => isNonEmptyString(toText(person.id)) && buildPhones(person),
  );

  if (peopleWithPhones.length === 0) {
    return { status: 'collected', updatedPeople: 0 };
  }

  const client = new CoreApiClient();
  const personIdsByApolloId = await findPersonIdsByApolloId({
    client,
    apolloIds: peopleWithPhones.map((person) => toText(person.id) ?? ''),
  });
  let updatedPeople = 0;

  for (const person of peopleWithPhones) {
    for (const recordId of personIdsByApolloId.get(toText(person.id) ?? '') ??
      []) {
      await updatePersonRecord({
        client,
        recordId,
        data: {
          phones: buildPhones(person),
          apolloPhoneNumbers: readPhoneNumbers(person),
        },
      });
      updatedPeople += 1;
    }
  }

  return { status: 'collected', updatedPeople };
};

export default defineLogicFunction({
  universalIdentifier:
    APOLLO_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIERS.collectPhoneNumbers,
  name: 'collect-phone-numbers',
  description:
    'Fetches the phone numbers Apollo revealed for an enrichment and writes them onto the matched people',
  timeoutSeconds: 120,
  handler,
});
