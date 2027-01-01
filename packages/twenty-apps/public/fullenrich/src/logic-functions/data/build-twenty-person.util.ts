import { isNonEmptyArray, isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import { buildTwentyEmails } from 'src/logic-functions/data/build-twenty-emails.util';
import { buildTwentyPhones } from 'src/logic-functions/data/build-twenty-phones.util';
import { matchSelectValue } from 'src/logic-functions/data/match-select-value.util';
import { mergeEmails } from 'src/logic-functions/data/merge-emails.util';
import { mergePhones } from 'src/logic-functions/data/merge-phones.util';
import {
  type FullEnrichContactInfo,
  type FullEnrichProfile,
} from 'src/logic-functions/types/fullenrich.types';
import {
  type ExistingTwentyPerson,
  SENIORITIES,
  type TwentyPersonUpdate,
} from 'src/logic-functions/types/twenty.types';
import { normalizePartialDate } from 'src/logic-functions/utils/normalize-partial-date.util';

// Standard fields belong to the user, so they are only filled when empty. App
// fields are refreshed, but never blanked by a missing FullEnrich value
export const buildTwentyPerson = ({
  existingPerson,
  profile,
  contactInfo,
  enrichedAt,
}: {
  existingPerson: ExistingTwentyPerson;
  profile?: FullEnrichProfile;
  contactInfo?: FullEnrichContactInfo;
  enrichedAt: string;
}): TwentyPersonUpdate => {
  const currentPosition = profile?.employment?.current;
  const professionalNetwork = profile?.social_profiles?.professional_network;
  const location = profile?.location;
  const jobFunction = currentPosition?.job_functions?.[0];
  const seniority = matchSelectValue(currentPosition?.seniority, SENIORITIES);
  const currentRoleStartedAt = normalizePartialDate(currentPosition?.start_at);
  const emails = mergeEmails({
    existingEmails: existingPerson.emails,
    foundEmails: isDefined(contactInfo)
      ? buildTwentyEmails(contactInfo)
      : undefined,
  });
  const phones = mergePhones({
    existingPhones: existingPerson.phones,
    foundPhones: isDefined(contactInfo)
      ? buildTwentyPhones(contactInfo)
      : undefined,
  });
  const hasExistingName =
    isNonEmptyString(existingPerson.name?.firstName) ||
    isNonEmptyString(existingPerson.name?.lastName);
  const hasLocation =
    isNonEmptyString(location?.city) ||
    isNonEmptyString(location?.region) ||
    isNonEmptyString(location?.country);

  return {
    fullEnrichEnrichedAt: enrichedAt,
    ...(isDefined(emails) && { emails }),
    ...(isDefined(phones) && { phones }),
    ...(!hasExistingName &&
      isNonEmptyString(profile?.first_name) &&
      isNonEmptyString(profile?.last_name) && {
        name: { firstName: profile.first_name, lastName: profile.last_name },
      }),
    ...(isNonEmptyString(profile?.id) && {
      fullEnrichPersonId: profile.id,
    }),
    ...(isNonEmptyString(profile?.headline) && {
      fullEnrichHeadline: profile.headline,
    }),
    ...(isNonEmptyString(profile?.description) && {
      fullEnrichAbout: profile.description,
    }),
    ...(isNonEmptyArray(profile?.skills) && {
      fullEnrichSkills: profile.skills,
    }),
    ...(isNonEmptyArray(profile?.languages) && {
      fullEnrichLanguages: profile.languages,
    }),
    ...(isNonEmptyArray(profile?.educations) && {
      fullEnrichEducations: profile.educations,
    }),
    ...(!isNonEmptyString(existingPerson.linkedinLink?.primaryLinkUrl) &&
      isNonEmptyString(professionalNetwork?.url) && {
        linkedinLink: {
          primaryLinkLabel: professionalNetwork?.handle ?? '',
          primaryLinkUrl: professionalNetwork.url,
        },
      }),
    ...(isDefined(professionalNetwork?.connection_count) &&
      professionalNetwork.connection_count > 0 && {
        fullEnrichLinkedinConnectionCount: professionalNetwork.connection_count,
      }),
    ...(hasLocation && {
      fullEnrichLocation: {
        // FullEnrich reports a person's location as city, region and country only
        addressStreet1: '',
        addressStreet2: '',
        addressCity: location?.city ?? '',
        addressState: location?.region ?? '',
        addressPostcode: '',
        addressCountry: location?.country ?? '',
      },
    }),
    ...(!isNonEmptyString(existingPerson.jobTitle) &&
      isNonEmptyString(currentPosition?.title) && {
        jobTitle: currentPosition.title,
      }),
    ...(isDefined(currentRoleStartedAt) && {
      fullEnrichCurrentRoleStartedAt: currentRoleStartedAt,
    }),
    ...(isDefined(seniority) && { fullEnrichSeniority: seniority }),
    ...(isNonEmptyString(jobFunction?.function) && {
      fullEnrichJobFunction: jobFunction.function,
    }),
    ...(isNonEmptyString(jobFunction?.sub_function) && {
      fullEnrichJobSubFunction: jobFunction.sub_function,
    }),
    ...(isNonEmptyArray(profile?.employment?.all) && {
      fullEnrichEmploymentHistory: profile.employment.all,
    }),
  };
};
