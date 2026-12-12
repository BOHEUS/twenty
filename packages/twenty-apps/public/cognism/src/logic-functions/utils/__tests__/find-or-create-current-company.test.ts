import { type CoreApiClient } from 'twenty-client-sdk/core';
import { describe, expect, it, vi } from 'vitest';

import { findOrCreateCurrentCompany } from 'src/logic-functions/utils/find-or-create-current-company';
import { type CognismPersonData } from 'src/logic-functions/types/cognism-person-data';

type CreateCompanyRequest = {
  createCompany: { __args: { data: Record<string, unknown> } };
};

const createDataOf = (request: unknown) =>
  (request as CreateCompanyRequest).createCompany.__args.data;

const newCache = () => new Map<string, string | undefined>();

describe('findOrCreateCurrentCompany', () => {
  it('returns undefined and issues no calls when Cognism gives no identifiers', async () => {
    const query = vi.fn();
    const mutation = vi.fn();
    const client = { query, mutation } as unknown as CoreApiClient;

    const result = await findOrCreateCurrentCompany({
      client,
      personData: {} as CognismPersonData,
      companyIdByMatchKeyCache: newCache(),
    });

    expect(result).toBeUndefined();
    expect(query).not.toHaveBeenCalled();
    expect(mutation).not.toHaveBeenCalled();
  });

  it('links an existing company matched by the employer name', async () => {
    const query = vi.fn(() =>
      Promise.resolve({
        companies: { edges: [{ node: { id: 'co-existing' } }] },
      }),
    );
    const mutation = vi.fn();
    const client = { query, mutation } as unknown as CoreApiClient;

    const result = await findOrCreateCurrentCompany({
      client,
      personData: { companyName: 'Acme' } as CognismPersonData,
      companyIdByMatchKeyCache: newCache(),
    });

    expect(result).toBe('co-existing');
    expect(mutation).not.toHaveBeenCalled();
  });

  it('returns an existing company id without creating one', async () => {
    const query = vi.fn(() =>
      Promise.resolve({
        companies: { edges: [{ node: { id: 'co-existing' } }] },
      }),
    );
    const mutation = vi.fn();
    const client = { query, mutation } as unknown as CoreApiClient;

    const result = await findOrCreateCurrentCompany({
      client,
      personData: {
        companyName: 'Acme',
      } as CognismPersonData,
      companyIdByMatchKeyCache: newCache(),
    });

    expect(result).toBe('co-existing');
    expect(mutation).not.toHaveBeenCalled();
  });

  it('creates a company from the Cognism data when none matches', async () => {
    const query = vi.fn(() => Promise.resolve({ companies: { edges: [] } }));
    let createdData: Record<string, unknown> | undefined;
    const mutation = vi.fn((request: unknown) => {
      createdData = createDataOf(request);

      return Promise.resolve({ createCompany: { id: 'co-new' } });
    });
    const client = { query, mutation } as unknown as CoreApiClient;

    const result = await findOrCreateCurrentCompany({
      client,
      personData: {
        companyName: 'Acme',
      } as CognismPersonData,
      companyIdByMatchKeyCache: newCache(),
    });

    expect(result).toBe('co-new');
    expect(createdData).toMatchObject({
      name: 'Acme',
    });
  });

  it('throws when the create mutation returns no company id', async () => {
    const query = vi.fn(() => Promise.resolve({ companies: { edges: [] } }));
    const mutation = vi.fn(() => Promise.resolve({ createCompany: null }));
    const client = { query, mutation } as unknown as CoreApiClient;

    await expect(
      findOrCreateCurrentCompany({
        client,
        personData: {
          companyName: 'Acme',
        } as CognismPersonData,
        companyIdByMatchKeyCache: newCache(),
      }),
    ).rejects.toThrow('Failed to create company: no id returned.');
  });

  it('re-finds the winner when a concurrent create hits a unique violation', async () => {
    let created = false;
    const query = vi.fn(() =>
      Promise.resolve(
        created
          ? { companies: { edges: [{ node: { id: 'co-race' } }] } }
          : { companies: { edges: [] } },
      ),
    );
    const mutation = vi.fn(() => {
      created = true;

      return Promise.reject(
        new Error('duplicate key value violates unique constraint'),
      );
    });
    const client = { query, mutation } as unknown as CoreApiClient;

    const result = await findOrCreateCurrentCompany({
      client,
      personData: {
        companyName: 'Acme',
      } as CognismPersonData,
      companyIdByMatchKeyCache: newCache(),
    });

    expect(result).toBe('co-race');
  });

  it('rethrows a non-unique-violation create error', async () => {
    const query = vi.fn(() => Promise.resolve({ companies: { edges: [] } }));
    const mutation = vi.fn(() => Promise.reject(new Error('network down')));
    const client = { query, mutation } as unknown as CoreApiClient;

    await expect(
      findOrCreateCurrentCompany({
        client,
        personData: {
          companyName: 'Acme',
        } as CognismPersonData,
        companyIdByMatchKeyCache: newCache(),
      }),
    ).rejects.toThrow('network down');
  });

  it('reuses a cached company id for an identical company without re-querying', async () => {
    const query = vi.fn(() =>
      Promise.resolve({
        companies: { edges: [{ node: { id: 'co-existing' } }] },
      }),
    );
    const mutation = vi.fn();
    const client = { query, mutation } as unknown as CoreApiClient;
    const companyIdByMatchKeyCache = newCache();
    const personData = {
      companyName: 'Acme',
    } as CognismPersonData;

    const first = await findOrCreateCurrentCompany({
      client,
      personData,
      companyIdByMatchKeyCache,
    });
    const second = await findOrCreateCurrentCompany({
      client,
      personData,
      companyIdByMatchKeyCache,
    });

    expect(first).toBe('co-existing');
    expect(second).toBe('co-existing');
    expect(query).toHaveBeenCalledTimes(1);
  });
});
