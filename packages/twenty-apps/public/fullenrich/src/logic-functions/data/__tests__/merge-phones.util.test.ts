import { describe, expect, it } from 'vitest';

import { mergePhones } from 'src/logic-functions/data/merge-phones.util';
import { type TwentyPhones } from 'src/logic-functions/types/twenty.types';

const EXISTING_PHONES: TwentyPhones = {
  primaryPhoneNumber: '676789065',
  primaryPhoneCallingCode: '+33',
  primaryPhoneCountryCode: 'FR',
  additionalPhones: [
    { number: '5551234567', callingCode: '+1', countryCode: 'US' },
  ],
};

const buildFoundPhones = (number: string, callingCode: string) => ({
  primaryPhoneNumber: number,
  primaryPhoneCallingCode: callingCode,
  primaryPhoneCountryCode: 'FR',
  additionalPhones: null,
});

describe('mergePhones', () => {
  it('should append a new number and leave the primary untouched', () => {
    expect(
      mergePhones({
        existingPhones: EXISTING_PHONES,
        foundPhones: buildFoundPhones('1 42 86 82 82', '+33'),
      }),
    ).toEqual({
      additionalPhones: [
        { number: '5551234567', callingCode: '+1', countryCode: 'US' },
        { number: '1 42 86 82 82', callingCode: '+33', countryCode: 'FR' },
      ],
    });
  });

  it.each([
    ['6 76 78 90 65', '+33'],
    ['+33676789065', ''],
    ['555-123-4567', '+1'],
  ])('should recognise %s (%s) as already known', (number, callingCode) => {
    expect(
      mergePhones({
        existingPhones: EXISTING_PHONES,
        foundPhones: buildFoundPhones(number, callingCode),
      }),
    ).toBeUndefined();
  });

  it('should fill an empty primary without dropping additional phones', () => {
    expect(
      mergePhones({
        existingPhones: { ...EXISTING_PHONES, primaryPhoneNumber: '' },
        foundPhones: buildFoundPhones('1 42 86 82 82', '+33'),
      }),
    ).toEqual({
      primaryPhoneNumber: '1 42 86 82 82',
      primaryPhoneCallingCode: '+33',
      primaryPhoneCountryCode: 'FR',
      additionalPhones: EXISTING_PHONES.additionalPhones,
    });
  });
});
