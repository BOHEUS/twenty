import { isArray } from '@sniptt/guards';

import { EMAIL_QUALITY_OPTIONS } from 'src/constants/email-quality-options';
import { JOB_FUNCTION_OPTIONS } from 'src/constants/job-function-options';
import { MANAGEMENT_LEVEL_OPTIONS } from 'src/constants/management-level-options';
import { buildAddress } from 'src/logic-functions/utils/build-address';
import { buildAllowedValues } from 'src/logic-functions/utils/build-allowed-values';
import { buildEmails } from 'src/logic-functions/utils/build-emails';
import { buildFullName } from 'src/logic-functions/utils/build-full-name';
import { buildLinks } from 'src/logic-functions/utils/build-links';
import { buildPhones } from 'src/logic-functions/utils/build-phones';
import { pickMultiSelect } from 'src/logic-functions/utils/pick-multi-select';
import { pickSelect } from 'src/logic-functions/utils/pick-select';
import { toDate } from 'src/logic-functions/utils/to-date';
import { toJsonArray } from 'src/logic-functions/utils/to-json-array';
import { toMultiValue } from 'src/logic-functions/utils/to-multi-value';
import { toStringArray } from 'src/logic-functions/utils/to-string-array';
import { toText } from 'src/logic-functions/utils/to-text';
import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';
import { type CognismPhoneNumber } from 'src/logic-functions/types/cognism-phone-number';
import { type MappedRecord } from 'src/logic-functions/types/mapped-record';
import { isDefined } from 'src/logic-functions/data/is-defined';
import { pruneUndefined } from 'src/logic-functions/data/prune-undefined';

const MANAGEMENT_LEVEL_VALUES = buildAllowedValues(MANAGEMENT_LEVEL_OPTIONS);
const JOB_FUNCTION_VALUES = buildAllowedValues(JOB_FUNCTION_OPTIONS);
const EMAIL_QUALITY_VALUES = buildAllowedValues(EMAIL_QUALITY_OPTIONS);

const toEventList = (event: unknown): unknown[] | undefined =>
  isArray(event) ? toJsonArray(event) : isDefined(event) ? [event] : undefined;

const collectPhoneNumbers = (
  contacts: CognismPersonData['contacts'],
): CognismPhoneNumber[] => {
  const mobilePhones = isArray(contacts?.mobilePhone)
    ? [...contacts.mobilePhone].sort(
        (left, right) => (left?.rank ?? Infinity) - (right?.rank ?? Infinity),
      )
    : [];

  return [contacts?.directPhone, ...mobilePhones].filter(
    (phoneNumber): phoneNumber is CognismPhoneNumber =>
      isDefined(toText(phoneNumber?.number)),
  );
};

export const mapPerson = (personData: CognismPersonData): MappedRecord => {
  const phoneNumbers = collectPhoneNumbers(personData.contacts);

  const standard = pruneUndefined({
    name: buildFullName({
      firstName: personData.firstName,
      lastName: personData.lastName,
      fullName: personData.name,
    }),
    emails: buildEmails([personData.contacts?.email?.handle]),
    phones: buildPhones(phoneNumbers.map((phoneNumber) => phoneNumber.number)),
    jobTitle: toText(personData.title),
    linkedinLink: buildLinks({ url: personData.linkedin }),
  });

  const cognism = pruneUndefined({
    cognismId: toText(personData.uuid),
    cognismRedeemId: toText(personData.redeemUuid),

    cognismLocation: buildAddress({
      city: personData.city,
      state: personData.state,
      country: personData.country,
    }),

    cognismManagementLevel: pickSelect({
      raw: personData.demographics?.seniority,
      allowedValues: MANAGEMENT_LEVEL_VALUES,
    }),
    cognismJobFunction: pickMultiSelect({
      rawValues: toMultiValue(personData.demographics?.department),
      allowedValues: JOB_FUNCTION_VALUES,
    }),
    cognismEmailQuality: pickSelect({
      raw: personData.contacts?.email?.quality,
      allowedValues: EMAIL_QUALITY_VALUES,
    }),

    cognismPositionStartDate: toDate(personData.jobJoinEvent?.at),

    cognismSkills: toStringArray(personData.skill),

    cognismPreviousAccounts: toJsonArray(personData.pastCompany),
    cognismEducation: toJsonArray(personData.education),
    cognismPhoneNumbers: toJsonArray(phoneNumbers),
    cognismJobJoinEvent: toEventList(personData.jobJoinEvent),
    cognismJobLeaveEvent: toEventList(personData.jobLeaveEvent),
    cognismJobTransitionEvent: toEventList(personData.jobTransitionEvent),
  });

  return { standard, cognism };
};
