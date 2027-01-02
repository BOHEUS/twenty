import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type EnrichmentSave,
  type SaveEnrichmentJobPayload,
} from 'src/logic-functions/types/save-enrichment-job.types';

const enqueueJobs = vi.fn();
const query = vi.fn();
const mutation = vi.fn();

vi.mock('twenty-sdk/logic-function', () => ({ enqueueJobs }));
vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
    mutation = mutation;
  },
}));

const { default: saveEnrichmentLogicFunction } =
  await import('src/logic-functions/save-enrichment');

const ENRICHED_AT = '2026-09-22T10:00:00.000Z';

const buildSave = (recordId: string): EnrichmentSave => ({
  type: 'person',
  recordId,
  contactInfo: {
    most_probable_work_email: {
      email: `${recordId}@example.com`,
      status: 'DELIVERABLE',
    },
  },
});

const runJob = (payload: Partial<SaveEnrichmentJobPayload> = {}) =>
  saveEnrichmentLogicFunction.config.handler(
    {
      saves: [buildSave('person-1'), buildSave('person-2')],
      enrichedAt: ENRICHED_AT,
      attempt: 1,
      ...payload,
    },
    {} as Parameters<typeof saveEnrichmentLogicFunction.config.handler>[1],
  );

beforeEach(() => {
  enqueueJobs.mockReset();
  mutation.mockReset().mockResolvedValue({ updatePerson: { id: 'person' } });
  query.mockReset().mockResolvedValue({
    people: {
      edges: [
        {
          node: {
            id: 'person-1',
            emails: { primaryEmail: 'kept@crm.com', additionalEmails: null },
          },
        },
        { node: { id: 'person-2' } },
      ],
    },
  });
});

describe('save-enrichment', () => {
  it('should keep the existing primary email', async () => {
    expect(await runJob()).toEqual({ saved: 2, missing: 0, retried: 0 });
    expect(mutation.mock.calls[0][0].updatePerson.__args).toMatchObject({
      id: 'person-1',
      data: {
        emails: {
          primaryEmail: 'kept@crm.com',
          additionalEmails: ['person-1@example.com'],
        },
      },
    });
  });

  it('should retry only the records that failed', async () => {
    mutation.mockRejectedValueOnce(new Error('Rate limit exceeded'));

    expect(await runJob()).toEqual({ saved: 1, missing: 0, retried: 1 });
    expect(enqueueJobs).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        jobs: [
          {
            payload: {
              saves: [buildSave('person-1')],
              enrichedAt: ENRICHED_AT,
              attempt: 2,
            },
          },
        ],
        delayMs: 120_000,
      }),
    );
  });

  it('should retry everything when the records cannot be read', async () => {
    query.mockRejectedValue(new Error('Rate limit exceeded'));

    expect(await runJob()).toEqual({ saved: 0, missing: 0, retried: 2 });
  });

  it('should skip a record deleted in the meantime without retrying', async () => {
    expect(await runJob({ saves: [buildSave('person-3')] })).toEqual({
      saved: 0,
      missing: 1,
      retried: 0,
    });
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should name the records it gives up on', async () => {
    mutation.mockRejectedValue(new Error('Invalid value'));

    await expect(
      runJob({ saves: [buildSave('person-1')], attempt: 5 }),
    ).rejects.toThrow('person person-1');
    expect(enqueueJobs).not.toHaveBeenCalled();
  });
});
