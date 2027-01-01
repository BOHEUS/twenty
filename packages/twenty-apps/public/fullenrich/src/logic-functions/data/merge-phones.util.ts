import { isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-sdk/utils';

import {
  type TwentyAdditionalPhone,
  type TwentyPhones,
} from 'src/logic-functions/types/twenty.types';

const keepDigits = (value: string | null | undefined): string =>
  (value ?? '').replace(/\D/g, '');

const isSamePhone = (
  firstPhone: TwentyAdditionalPhone,
  secondPhone: TwentyAdditionalPhone,
): boolean => {
  const firstNumber = keepDigits(firstPhone.number);
  const secondNumber = keepDigits(secondPhone.number);
  const firstCallingCode = keepDigits(firstPhone.callingCode);
  const secondCallingCode = keepDigits(secondPhone.callingCode);
  const isCallingCodeMissing =
    firstCallingCode === '' || secondCallingCode === '';

  return (
    firstCallingCode + firstNumber === secondCallingCode + secondNumber ||
    (isCallingCodeMissing && firstNumber === secondNumber)
  );
};

const getPrimaryPhone = (phones: TwentyPhones): TwentyAdditionalPhone => ({
  number: phones.primaryPhoneNumber,
  callingCode: phones.primaryPhoneCallingCode,
  countryCode: phones.primaryPhoneCountryCode,
});

export const mergePhones = ({
  existingPhones,
  foundPhones,
}: {
  existingPhones: TwentyPhones | null | undefined;
  foundPhones: TwentyPhones | undefined;
}): Partial<TwentyPhones> | undefined => {
  if (!isDefined(foundPhones)) {
    return undefined;
  }

  const existingAdditionalPhones = existingPhones?.additionalPhones ?? [];
  const hasExistingPrimaryPhone = isNonEmptyString(
    existingPhones?.primaryPhoneNumber,
  );
  const knownPhones = [
    ...(isDefined(existingPhones) && hasExistingPrimaryPhone
      ? [getPrimaryPhone(existingPhones)]
      : []),
    ...existingAdditionalPhones,
  ];
  const newPhones = [
    getPrimaryPhone(foundPhones),
    ...(foundPhones.additionalPhones ?? []),
  ].filter(
    (phone) =>
      !knownPhones.some((knownPhone) => isSamePhone(knownPhone, phone)),
  );

  if (newPhones.length === 0) {
    return undefined;
  }

  if (hasExistingPrimaryPhone) {
    return { additionalPhones: [...existingAdditionalPhones, ...newPhones] };
  }

  const [primaryPhone, ...newAdditionalPhones] = newPhones;
  const additionalPhones = [
    ...existingAdditionalPhones,
    ...newAdditionalPhones,
  ];

  return {
    primaryPhoneNumber: primaryPhone.number,
    primaryPhoneCallingCode: primaryPhone.callingCode,
    primaryPhoneCountryCode: primaryPhone.countryCode,
    additionalPhones: additionalPhones.length > 0 ? additionalPhones : null,
  };
};
