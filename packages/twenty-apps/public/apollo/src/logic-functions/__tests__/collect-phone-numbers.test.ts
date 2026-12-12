import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handler } from 'src/logic-functions/collect-phone-numbers';
import { enqueuePhoneCollection } from 'src/logic-functions/utils/enqueue-phone-collection';
import { updatePersonRecord } from 'src/logic-functions/utils/update-person-record';

const query = vi.fn();

vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
  },
}));

vi.mock('twenty-sdk/logic-function', () => ({
  reportConnectionAuthFailure: vi.fn(async () => undefined),
}));

vi.mock('src/logic-functions/utils/find-apollo-connection', () => ({
  findApolloConnection: vi.fn(async () => ({
    id: 'connection-1',
    accessToken: 'access-token',
  })),
}));

vi.mock('src/logic-functions/utils/enqueue-phone-collection', async () => ({
  ...(await vi.importActual<object>(
    'src/logic-functions/utils/enqueue-phone-collection',
  )),
  enqueuePhoneCollection: vi.fn(async () => undefined),
}));

vi.mock('src/logic-functions/utils/update-person-record', () => ({
  updatePersonRecord: vi.fn(async () => undefined),
}));

const stubApollo = (body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })),
  );

describe('collect-phone-numbers', () => {
  beforeEach(() => {
    query.mockResolvedValue({
      people: { edges: [{ node: { id: 'person-1', apolloId: 'apollo-1' } }] },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('writes the revealed numbers onto the person matched by Apollo id', async () => {
    stubApollo({
      status: 'completed',
      people: [
        {
          id: 'apollo-1',
          phone_numbers: [
            { raw_number: '(202) 555-0116', sanitized_number: '+12025550116' },
          ],
        },
      ],
    });

    const result = await handler({
      requestId: 'request-7',
      userWorkspaceId: 'user-1',
      attempt: 1,
    });

    expect(fetch).toHaveBeenCalledWith(
      'https://api.apollo.io/api/v1/webhook_result/request-7',
      expect.anything(),
    );
    expect(result).toEqual({ status: 'collected', updatedPeople: 1 });
    expect(updatePersonRecord).toHaveBeenCalledWith(
      expect.objectContaining({
        recordId: 'person-1',
        data: expect.objectContaining({
          phones: { primaryPhoneNumber: '+12025550116' },
        }),
      }),
    );
  });

  it('checks again later while Apollo is still looking', async () => {
    stubApollo({ status: 'pending' });

    const result = await handler({
      requestId: 'request-7',
      userWorkspaceId: 'user-1',
      attempt: 2,
    });

    expect(result).toEqual({ status: 'pending', attempt: 2 });
    expect(enqueuePhoneCollection).toHaveBeenCalledWith({
      requestId: 'request-7',
      userWorkspaceId: 'user-1',
      attempt: 3,
    });
    expect(updatePersonRecord).not.toHaveBeenCalled();
  });

  it('gives up after the last attempt', async () => {
    stubApollo({ status: 'pending' });

    const result = await handler({
      requestId: 'request-7',
      userWorkspaceId: 'user-1',
      attempt: 10,
    });

    expect(result).toEqual({ status: 'collected', updatedPeople: 0 });
    expect(enqueuePhoneCollection).not.toHaveBeenCalled();
  });
});
