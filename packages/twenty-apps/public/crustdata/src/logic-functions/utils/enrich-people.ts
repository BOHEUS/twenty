import {
  CRUSTDATA_PERSON_ENRICH_PATH,
  CRUSTDATA_PERSON_IDENTIFY_PATH,
} from 'src/constants/crustdata-api';
import { PERSON_ENRICH_FIELDS } from 'src/constants/person-enrich-fields';
import { dedupeIdentifiers } from 'src/logic-functions/utils/dedupe-identifiers';
import { enrichIdentifiers } from 'src/logic-functions/utils/enrich-identifiers';
import { postContactEnrich } from 'src/logic-functions/utils/post-contact-enrich';
import { type CrustdataEnrichResult } from 'src/types/crustdata-enrich-result';
import { type CrustdataPersonData } from 'src/types/crustdata-person-data';
import { type PersonEnrichParams } from 'src/types/person-enrich-params';
import { isDefined } from 'src/utils/is-defined';

export type PersonEnrichBatchResult = {
  results: CrustdataEnrichResult<CrustdataPersonData>[];
  creditsUsed: number;
};

const MISSING_RESULT: CrustdataEnrichResult<CrustdataPersonData> = {
  outcome: 'error',
  httpStatus: 0,
  message: 'Crustdata returned no result for this person.',
};

const toPersonIdKey = (personData: CrustdataPersonData | undefined) =>
  isDefined(personData?.crustdata_person_id)
    ? String(personData.crustdata_person_id)
    : undefined;

const withContact = (
  result: CrustdataEnrichResult<CrustdataPersonData>,
  contactPersonData: CrustdataPersonData | undefined,
): CrustdataEnrichResult<CrustdataPersonData> =>
  result.outcome === 'matched' && isDefined(contactPersonData?.contact)
    ? {
        ...result,
        data: { ...result.data, contact: contactPersonData.contact },
      }
    : result;

export const enrichPeople = async (
  params: PersonEnrichParams[],
): Promise<PersonEnrichBatchResult> => {
  const profileUrls = dedupeIdentifiers(
    params
      .filter((entry) => entry.matchOn === 'profileUrl')
      .map((entry) => entry.profileUrl),
  );
  const identifyEmails = dedupeIdentifiers(
    params
      .filter((entry) => entry.matchOn === 'email')
      .map((entry) => entry.email),
  );
  const businessEmails = dedupeIdentifiers([
    ...params
      .filter((entry) => entry.matchOn === 'businessEmail')
      .map((entry) => entry.businessEmail),
    ...params
      .filter((entry) => entry.matchOn === 'email' && entry.enrichContactData)
      .map((entry) => (entry.matchOn === 'email' ? entry.email : '')),
  ]);
  const shouldEnrichProfileContacts = params.some(
    (entry) => entry.matchOn === 'profileUrl' && entry.enrichContactData,
  );

  const [profiles, identified, profileContacts, emailContacts] =
    await Promise.all([
      enrichIdentifiers<CrustdataPersonData>({
        path: CRUSTDATA_PERSON_ENRICH_PATH,
        body: {
          professional_network_profile_urls: profileUrls,
          fields: [...PERSON_ENRICH_FIELDS],
        },
        identifiers: profileUrls,
        dataKey: 'person_data',
      }),
      enrichIdentifiers<CrustdataPersonData>({
        path: CRUSTDATA_PERSON_IDENTIFY_PATH,
        body: { emails: identifyEmails },
        identifiers: identifyEmails,
        dataKey: 'person_data',
      }),
      postContactEnrich({
        identifierType: 'professional_network_profile_urls',
        identifiers: shouldEnrichProfileContacts ? profileUrls : [],
      }),
      postContactEnrich({
        identifierType: 'business_emails',
        identifiers: businessEmails,
      }),
    ]);

  // Identify returns only the basic profile, so each match is enriched again
  // on its Crustdata person id for the sections the app maps
  const identifiedPersonIds = dedupeIdentifiers(
    [...identified.resultByIdentifier.values()]
      .map((result) =>
        result.outcome === 'matched' ? toPersonIdKey(result.data) : undefined,
      )
      .filter(isDefined),
  );
  const identifiedProfiles = await enrichIdentifiers<CrustdataPersonData>({
    path: CRUSTDATA_PERSON_ENRICH_PATH,
    body: {
      crustdata_person_ids: identifiedPersonIds.map(Number),
      fields: [...PERSON_ENRICH_FIELDS],
    },
    identifiers: identifiedPersonIds,
    dataKey: 'person_data',
  });

  const results = params.map(
    (entry): CrustdataEnrichResult<CrustdataPersonData> => {
      if (entry.matchOn === 'businessEmail') {
        const personData = emailContacts.personDataByIdentifier.get(
          entry.businessEmail.toLowerCase(),
        );

        return isDefined(personData)
          ? { outcome: 'matched', httpStatus: 200, data: personData }
          : { outcome: 'not_found', httpStatus: 200 };
      }

      if (entry.matchOn === 'email') {
        const identifyResult =
          identified.resultByIdentifier.get(entry.email.toLowerCase()) ??
          MISSING_RESULT;

        if (identifyResult.outcome !== 'matched') {
          return identifyResult;
        }

        const personIdKey = toPersonIdKey(identifyResult.data);
        const profileResult = isDefined(personIdKey)
          ? identifiedProfiles.resultByIdentifier.get(personIdKey)
          : undefined;

        return withContact(
          profileResult?.outcome === 'matched' ? profileResult : identifyResult,
          emailContacts.personDataByIdentifier.get(entry.email.toLowerCase()),
        );
      }

      const profileResult =
        profiles.resultByIdentifier.get(entry.profileUrl.toLowerCase()) ??
        MISSING_RESULT;

      return withContact(
        profileResult,
        profileContacts.personDataByIdentifier.get(
          entry.profileUrl.toLowerCase(),
        ),
      );
    },
  );

  return {
    results,
    creditsUsed:
      profiles.creditsUsed +
      identified.creditsUsed +
      identifiedProfiles.creditsUsed +
      profileContacts.creditsUsed +
      emailContacts.creditsUsed,
  };
};
