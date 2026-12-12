import { chargeCredits } from 'twenty-sdk/billing';

import { BILLING_MARGIN_MULTIPLIER } from 'src/constants/billing-margin-multiplier';
import { MICRO_CREDITS_PER_DOLLAR } from 'src/constants/micro-credits-per-dollar';
import { PERSON_MATCH_COST_DOLLARS } from 'src/constants/person-match-cost-dollars';

// Cognism spends a credit on a matched person only; company matches and misses
// cost search tokens, which are part of the subscription.
export const chargeMatchedPeople = async (
  matchedCount: number,
): Promise<void> => {
  if (matchedCount === 0) {
    return;
  }

  const creditsPerMatchMicro = Math.round(
    PERSON_MATCH_COST_DOLLARS *
      BILLING_MARGIN_MULTIPLIER *
      MICRO_CREDITS_PER_DOLLAR,
  );

  await chargeCredits({
    creditsUsedMicro: matchedCount * creditsPerMatchMicro,
    operationType: 'CODE_EXECUTION',
    quantity: matchedCount,
    resourceContext: 'cognism/person',
  });
};
