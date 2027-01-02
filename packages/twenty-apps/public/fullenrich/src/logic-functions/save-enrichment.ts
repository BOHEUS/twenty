import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';
import { enqueueJobs } from 'twenty-sdk/logic-function';
import { isDefined } from 'twenty-sdk/utils';

import {
  SAVE_ENRICHMENT_MAX_ATTEMPTS,
  SAVE_ENRICHMENT_RETRY_DELAY_MS,
} from 'src/constants/save-enrichment';
import { SAVE_ENRICHMENT_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { buildTwentyCompany } from 'src/logic-functions/data/build-twenty-company.util';
import { buildTwentyPerson } from 'src/logic-functions/data/build-twenty-person.util';
import {
  fetchTwentyCompanies,
  fetchTwentyPeople,
} from 'src/logic-functions/data/fetch-records.util';
import {
  updateCompanyInTwenty,
  updatePersonInTwenty,
} from 'src/logic-functions/data/update-records.util';
import {
  type CompanySave,
  type EnrichmentSave,
  type PersonSave,
  type SaveEnrichmentJobPayload,
} from 'src/logic-functions/types/save-enrichment-job.types';
import { logger } from 'src/logic-functions/utils/logger.util';

type SaveEnrichmentResult = { saved: number; missing: number; retried: number };

const fetchExistingRecords = async (saves: EnrichmentSave[]) => {
  const [people, companies] = await Promise.all([
    fetchTwentyPeople(
      saves
        .filter((save): save is PersonSave => save.type === 'person')
        .map(({ recordId }) => recordId),
    ),
    fetchTwentyCompanies(
      saves
        .filter((save): save is CompanySave => save.type === 'company')
        .map(({ recordId }) => recordId),
    ),
  ]);

  return {
    peopleById: new Map(people.map((person) => [person.id, person])),
    companiesById: new Map(companies.map((company) => [company.id, company])),
  };
};

const saveRecord = async ({
  save,
  existingRecords: { peopleById, companiesById },
  enrichedAt,
  client,
}: {
  save: EnrichmentSave;
  existingRecords: Awaited<ReturnType<typeof fetchExistingRecords>>;
  enrichedAt: string;
  client: CoreApiClient;
}): Promise<'saved' | 'missing'> => {
  if (save.type === 'person') {
    const existingPerson = peopleById.get(save.recordId);

    if (!isDefined(existingPerson)) {
      return 'missing';
    }

    await updatePersonInTwenty({
      personId: save.recordId,
      updateData: buildTwentyPerson({
        existingPerson,
        profile: save.profile,
        contactInfo: save.contactInfo,
        enrichedAt,
      }),
      client,
    });

    return 'saved';
  }

  const existingCompany = companiesById.get(save.recordId);

  if (!isDefined(existingCompany)) {
    return 'missing';
  }

  await updateCompanyInTwenty({
    companyId: save.recordId,
    updateData: buildTwentyCompany({
      existingCompany,
      company: save.company,
      enrichedAt,
    }),
    client,
  });

  return 'saved';
};

const handler = async ({
  saves,
  enrichedAt,
  attempt,
}: SaveEnrichmentJobPayload): Promise<SaveEnrichmentResult> => {
  const failedSaves: EnrichmentSave[] = [];
  let saved = 0;
  let missing = 0;

  try {
    const existingRecords = await fetchExistingRecords(saves);
    const client = new CoreApiClient();

    for (const save of saves) {
      try {
        const outcome = await saveRecord({
          save,
          existingRecords,
          enrichedAt,
          client,
        });

        if (outcome === 'saved') {
          saved += 1;
        } else {
          missing += 1;
          logger.warn(`The ${save.type} ${save.recordId} no longer exists.`);
        }
      } catch (error) {
        failedSaves.push(save);
        logger.error(`Failed to update ${save.type} ${save.recordId}`, error);
      }
    }
  } catch (error) {
    failedSaves.push(...saves);
    logger.error('Failed to read the records to update', error);
  }

  logger.info(
    `Enrichment save attempt ${attempt}: ${saved} saved, ${missing} missing, ${failedSaves.length} failed.`,
  );

  if (failedSaves.length === 0) {
    return { saved, missing, retried: 0 };
  }

  if (attempt >= SAVE_ENRICHMENT_MAX_ATTEMPTS) {
    throw new Error(
      `Gave up on ${failedSaves.length} record(s) after ${attempt} attempts: ${failedSaves.map(({ type, recordId }) => `${type} ${recordId}`).join(', ')}`,
    );
  }

  const retryPayload: SaveEnrichmentJobPayload = {
    saves: failedSaves,
    enrichedAt,
    attempt: attempt + 1,
  };

  await enqueueJobs({
    logicFunctionUniversalIdentifier:
      SAVE_ENRICHMENT_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
    jobs: [{ payload: retryPayload }],
    delayMs: SAVE_ENRICHMENT_RETRY_DELAY_MS,
  });

  return { saved, missing, retried: failedSaves.length };
};

export default defineLogicFunction({
  universalIdentifier: SAVE_ENRICHMENT_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'save-enrichment',
  description:
    'Writes enqueued FullEnrich results back onto Twenty records, retrying the ones that fail',
  timeoutSeconds: 300,
  handler,
});
