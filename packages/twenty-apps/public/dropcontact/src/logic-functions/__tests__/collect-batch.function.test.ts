import { afterEach, describe, expect, it, vi } from 'vitest';

import { handler } from 'src/logic-functions/collect-batch.function';
import { enrichPeopleCore } from 'src/logic-functions/handlers/enrich-people';
import { findPendingPersonIds } from 'src/logic-functions/utils/find-pending-person-ids';

vi.mock('twenty-client-sdk/core', () => ({ CoreApiClient: vi.fn() }));

vi.mock('src/logic-functions/utils/find-pending-person-ids', () => ({
  findPendingPersonIds: vi.fn(),
}));

vi.mock('src/logic-functions/handlers/enrich-people', () => ({
  enrichPeopleCore: vi.fn(async () => ({ success: true })),
}));

describe('collect-batch', () => {
  afterEach(() => {
    vi.mocked(enrichPeopleCore).mockClear();
  });

  it('enriches the people still pending on the batch', async () => {
    vi.mocked(findPendingPersonIds).mockResolvedValueOnce(['p1', 'p2']);

    await handler({ requestId: 'request-1' });

    expect(findPendingPersonIds).toHaveBeenCalledWith(
      expect.objectContaining({ requestId: 'request-1' }),
    );
    expect(enrichPeopleCore).toHaveBeenCalledWith(
      expect.objectContaining({ input: { records: ['p1', 'p2'] } }),
    );
  });

  it('does nothing once a run has already collected the batch', async () => {
    vi.mocked(findPendingPersonIds).mockResolvedValueOnce([]);

    expect(await handler({ requestId: 'request-1' })).toEqual({ collected: 0 });
    expect(enrichPeopleCore).not.toHaveBeenCalled();
  });
});
