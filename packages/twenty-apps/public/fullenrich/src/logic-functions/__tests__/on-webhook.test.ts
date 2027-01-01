import { createHmac } from 'crypto';

import { type RoutePayload } from 'twenty-sdk/define';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FULLENRICH_API_KEY_VARIABLE } from 'src/constants/application-variables';
import { FULLENRICH_SIGNATURE_HEADER } from 'src/constants/fullenrich-api';
import { type FullEnrichWebhookPayload } from 'src/logic-functions/types/fullenrich.types';

const API_KEY = 'secret-key';

const query = vi.fn();
const mutation = vi.fn();

vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    query = query;
    mutation = mutation;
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

beforeEach(() => {
  process.env[FULLENRICH_API_KEY_VARIABLE] = API_KEY;
  query.mockReset().mockResolvedValue({
    people: {
      edges: [
        {
          node: {
            id: 'person-2',
            emails: { primaryEmail: 'kept@crm.com', additionalEmails: null },
          },
        },
      ],
    },
  });
  mutation.mockReset().mockResolvedValue({ updatePerson: { id: 'person-2' } });
});

afterEach(() => {
  delete process.env[FULLENRICH_API_KEY_VARIABLE];
});

describe('on-webhook', () => {
  it('should skip a deleted person and keep the existing email of the next one', async () => {
    const result = await callWebhook([
      buildRecord('person-1'),
      buildRecord('person-2'),
    ]);

    expect(result).toEqual({
      updatedPeople: 1,
      updatedCompanies: 0,
      failedUpdates: 0,
    });
    expect(mutation).toHaveBeenCalledOnce();
    expect(mutation.mock.calls[0][0].updatePerson.__args).toMatchObject({
      id: 'person-2',
      data: {
        emails: {
          primaryEmail: 'kept@crm.com',
          additionalEmails: ['person-2@example.com'],
        },
      },
    });
  });

  it('should keep processing the batch after a rejected update', async () => {
    query.mockResolvedValue({
      people: {
        edges: [{ node: { id: 'person-1' } }, { node: { id: 'person-2' } }],
      },
    });
    mutation.mockRejectedValueOnce(new Error('Invalid value'));

    expect(
      await callWebhook([buildRecord('person-1'), buildRecord('person-2')]),
    ).toEqual({ updatedPeople: 1, updatedCompanies: 0, failedUpdates: 1 });
  });

  it('should ask for a redelivery when nothing could be written', async () => {
    mutation.mockRejectedValue(new Error('Database unavailable'));

    expect(await callWebhook([buildRecord('person-2')])).toMatchObject({
      status: 500,
    });
  });

  it('should answer 401 to a wrong signature without writing', async () => {
    expect(
      await callWebhook([buildRecord('person-2')], 'another-key'),
    ).toMatchObject({ status: 401 });
    expect(mutation).not.toHaveBeenCalled();
  });

  it('should ask for a redelivery when the API key is missing', async () => {
    delete process.env[FULLENRICH_API_KEY_VARIABLE];

    expect(await callWebhook([buildRecord('person-2')])).toMatchObject({
      status: 500,
    });
  });

  it('should not mark a person as enriched when nothing came back', async () => {
    const result = await callWebhook([
      { input: {}, custom: { personId: 'person-2' }, contact_info: {} },
    ]);

    expect(result).toMatchObject({ updatedPeople: 0, failedUpdates: 0 });
    expect(mutation).not.toHaveBeenCalled();
  });
});
