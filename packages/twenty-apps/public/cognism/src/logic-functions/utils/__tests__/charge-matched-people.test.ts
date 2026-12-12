import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chargeCredits } from 'twenty-sdk/billing';

import { chargeMatchedPeople } from 'src/logic-functions/utils/charge-matched-people';

vi.mock('twenty-sdk/billing', () => ({
  chargeCredits: vi.fn(async () => undefined),
}));

describe('chargeMatchedPeople', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('charges matched people at the Cognism list price plus margin', async () => {
    await chargeMatchedPeople(3);

    expect(chargeCredits).toHaveBeenCalledExactlyOnceWith({
      creditsUsedMicro: 3 * 300_000,
      operationType: 'CODE_EXECUTION',
      quantity: 3,
      resourceContext: 'cognism/person',
    });
  });

  it('does not charge when nobody matched', async () => {
    await chargeMatchedPeople(0);

    expect(chargeCredits).not.toHaveBeenCalled();
  });
});
