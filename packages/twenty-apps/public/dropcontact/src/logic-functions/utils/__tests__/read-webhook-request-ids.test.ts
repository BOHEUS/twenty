import { describe, expect, it } from 'vitest';

import { readWebhookRequestIds } from 'src/logic-functions/utils/read-webhook-request-ids';

describe('readWebhookRequestIds', () => {
  it('reads each request id once from the event array', () => {
    expect(
      readWebhookRequestIds([
        {
          id: 'event-1',
          event_type: 'enrich_api_result',
          data: { request_id: 'request-1', data: [] },
        },
        { id: 'event-2', data: { request_id: 'request-1' } },
        { id: 'event-3', data: { request_id: 'request-2' } },
      ]),
    ).toEqual(['request-1', 'request-2']);
  });

  it('ignores a body that names no request', () => {
    expect(readWebhookRequestIds({ hello: 'world' })).toEqual([]);
    expect(readWebhookRequestIds(undefined)).toEqual([]);
  });
});
