import { createHmac } from 'crypto';

import { type RoutePayload } from 'twenty-sdk/define';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FULLENRICH_API_KEY_VARIABLE } from 'src/constants/application-variables';
import { FULLENRICH_SIGNATURE_HEADER } from 'src/constants/fullenrich-api';
import { type FullEnrichWebhookPayload } from 'src/logic-functions/types/fullenrich.types';
import {
  type EnrichmentSave,
  type SaveEnrichmentJobPayload,
} from 'src/logic-functions/types/save-enrichment-job.types';

const API_KEY = 'secret-key';

const query = vi.fn();
const enqueueJobs = vi.fn();

vi.mock('twenty-sdk/logic-function', async (importOriginal) => ({
  ...(await importOriginal<typeof import('twenty-sdk/logic-function')>()),
  enqueueJobs,
}));
vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
  },
}));

const { default: onWebhookLogicFunction } =
  await import('src/logic-functions/on-webhook');

const buildRecord = (personId: string) => ({
  input: {},
  custom: { personId },
  contact_info: {
    most_probable_work_email: {
      email: `${personId}@example.com`,
      status: 'DELIVERABLE' as const,
    },
  },
});

const callWebhook = (
  data: FullEnrichWebhookPayload['data'],
  signingKey = API_KEY,
) => {
  const body: FullEnrichWebhookPayload = {
    id: 'enrichment-1',
    name: 'Batch',
    status: 'FINISHED',
    cost: { credits: 1 },
    data,
  };
  const rawBody = JSON.stringify(body);
  const event: Partial<RoutePayload<FullEnrichWebhookPayload>> = {
    body,
    rawBody,
    headers: {
      [FULLENRICH_SIGNATURE_HEADER]: createHmac('sha1', signingKey)
        .update(rawBody, 'utf8')
        .digest('hex'),
    },
  };

  return onWebhookLogicFunction.config.handler(
    event as RoutePayload<FullEnrichWebhookPayload>,
    {} as Parameters<typeof onWebhookLogicFunction.config.handler>[1],
  );
};

const getQueuedSaves = (): EnrichmentSave[] =>
  enqueueJobs.mock.calls.flatMap(([{ jobs }]) =>
    jobs.flatMap(
      ({ payload }: { payload: SaveEnrichmentJobPayload }) => payload.saves,
    ),
  );

const buildRecordWithCompany = (personId: string, domain: string) => ({
  input: {},
  custom: { personId, companyId: 'company-1' },
  profile: {
    employment: { current: { company: { name: 'Example', domain } } },
  },
});

beforeEach(() => {
  process.env[FULLENRICH_API_KEY_VARIABLE] = API_KEY;
  enqueueJobs.mockReset();
  query.mockReset().mockResolvedValue({
    companies: {
      edges: [
        {
          node: {
            id: 'company-1',
            domainName: { primaryLinkUrl: 'example.com' },
          },
        },
      ],
    },
  });
});

afterEach(() => {
  delete process.env[FULLENRICH_API_KEY_VARIABLE];
});

describe('on-webhook', () => {
  it('should queue the results in paced jobs a redelivery cannot duplicate', async () => {
    const result = await callWebhook(
      Array.from({ length: 41 }, (_unused, index) =>
        buildRecord(`person-${index}`),
      ),
    );

    expect(result).toEqual({ queuedSaves: 41 });

    const [{ jobs, limiter }] = enqueueJobs.mock.calls[0];
    expect(limiter).toEqual({ max: 5, durationMs: 60_000 });
    expect(jobs.map(({ jobId }: { jobId: string }) => jobId)).toEqual([
      'save-enrichment-1-FINISHED-0',
      'save-enrichment-1-FINISHED-1',
    ]);
  });

  it('should save a company shared by several people once', async () => {
    await callWebhook([
      buildRecordWithCompany('person-1', 'previous-employer.com'),
      buildRecordWithCompany('person-2', 'example.com'),
      buildRecordWithCompany('person-3', 'example.com'),
    ]);

    expect(
      getQueuedSaves().map(({ type, recordId }) => [type, recordId]),
    ).toEqual([
      ['person', 'person-1'],
      ['person', 'person-2'],
      ['person', 'person-3'],
      ['company', 'company-1'],
    ]);
  });

  it('should not save a person nothing came back for', async () => {
    expect(
      await callWebhook([
        { input: {}, custom: { personId: 'person-1' }, contact_info: {} },
      ]),
    ).toEqual({ queuedSaves: 0 });
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should answer 401 to a wrong signature without queuing', async () => {
    expect(
      await callWebhook([buildRecord('person-1')], 'another-key'),
    ).toMatchObject({ status: 401 });
    expect(enqueueJobs).not.toHaveBeenCalled();
  });

  it('should ask for a redelivery when the API key is missing', async () => {
    delete process.env[FULLENRICH_API_KEY_VARIABLE];

    expect(await callWebhook([buildRecord('person-1')])).toMatchObject({
      status: 500,
    });
  });
});
