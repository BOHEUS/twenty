import { afterEach, describe, expect, it, vi } from 'vitest';
import { type RoutePayload } from 'twenty-sdk/define';
import { enqueueJobs } from 'twenty-sdk/logic-function';

import { DROPCONTACT_LOGIC_FUNCTION_CONSTANTS } from 'src/constants/universal-identifiers';
import { handler } from 'src/logic-functions/on-webhook.function';

vi.mock('twenty-sdk/logic-function', () => ({
  enqueueJobs: vi.fn(async ({ jobs }: { jobs: unknown[] }) => ({
    enqueued: true,
    enqueuedJobsCount: jobs.length,
  })),
}));

const toRoutePayload = (body: unknown) =>
  ({
    body,
    headers: {},
    queryStringParameters: {},
  }) as unknown as RoutePayload<unknown>;

describe('on-webhook', () => {
  afterEach(() => {
    vi.mocked(enqueueJobs).mockClear();
  });

  it('queues one collection job per request, keyed by the request id', async () => {
    const result = await handler(
      toRoutePayload([{ data: { request_id: 'request-1' } }]),
    );

    expect(result).toEqual({ enqueuedJobsCount: 1 });
    expect(enqueueJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        logicFunctionUniversalIdentifier:
          DROPCONTACT_LOGIC_FUNCTION_CONSTANTS.collectBatch.universalIdentifier,
        jobs: [
          {
            jobId: 'dropcontact-batch-request-1',
            payload: { requestId: 'request-1' },
          },
        ],
      }),
    );
  });

  it('queues nothing for a payload without a request id', async () => {
    expect(await handler(toRoutePayload({}))).toEqual({ enqueuedJobsCount: 0 });
    expect(enqueueJobs).not.toHaveBeenCalled();
  });
});
