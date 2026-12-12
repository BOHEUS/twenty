import { isNumber } from '@sniptt/guards';

import { CognismInvalidInputError } from 'src/logic-functions/errors/cognism-invalid-input-error';
import { isDefined } from 'src/logic-functions/data/is-defined';

export const resolveMinMatchScore = (
  inputMinMatchScore?: number,
): number | undefined => {
  if (!isDefined(inputMinMatchScore)) {
    return undefined;
  }

  // Cognism's match score is raw and unnormalised, so only its sign is checked
  if (!isNumber(inputMinMatchScore) || !Number.isFinite(inputMinMatchScore) || inputMinMatchScore < 0) {
    throw new CognismInvalidInputError(
      'Minimum match score must be a number of 0 or more.',
    );
  }

  return inputMinMatchScore;
};
