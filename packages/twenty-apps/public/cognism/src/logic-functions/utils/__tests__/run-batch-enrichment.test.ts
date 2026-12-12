import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type CoreApiClient } from 'twenty-client-sdk/core';
import { chargeCredits } from 'twenty-sdk/billing';

import { UPDATE_FIELDS_OPTIONS } from 'src/constants/update-fields-options';
import { runBatchEnrichment } from 'src/logic-functions/utils/run-batch-enrichment';
import { type BatchEnrichmentAdapter } from 'src/logic-functions/types/batch-enrichment-adapter';
import { type CognismEnrichResult } from 'src/logic-functions/types/cognism-enrich-result';

vi.mock('twenty-sdk/billing', () => ({
  chargeCredits: vi.fn(async () => undefined),
}));

const FAKE_CREDITS_PER_MATCH_MICRO = 120_000;

type FakeNode = {
  id: string;
  hasIdentifier: boolean;
};
type FakeData = { id: string };
type FakeParams = { id: string };

type BuildMatchedDataArgs = Parameters<
  BatchEnrichmentAdapter<FakeNode, FakeData, FakeParams>['buildMatchedData']
>[0];

type RecordConfig = {
  id: string;
  exists?: boolean;
  hasIdentifier?: boolean;
  outcome?: CognismEnrichResult<FakeData>;
  updateFails?: boolean;
  buildFails?: boolean;
};

const CLIENT = {} as CoreApiClient;

const buildHarness = (configs: RecordConfig[]) => {
  const byId = new Map(configs.map((config) => [config.id, config]));

  const readRecords = vi.fn(
    async ({
      recordIds,
    }: {
      client: CoreApiClient;
      recordIds: string[];
    }): Promise<FakeNode[]> =>
      recordIds
        .map((id) => byId.get(id))
        .filter(
          (config): config is RecordConfig =>
            isPresent(config) && config.exists !== false,
        )
        .map((config) => ({
          id: config.id,
          hasIdentifier: config.hasIdentifier !== false,
        })),
  );

  const enrichBatch = vi.fn(
    async (params: FakeParams[]): Promise<CognismEnrichResult<FakeData>[]> =>
      params.map(
        (param) =>
          byId.get(param.id)?.outcome ?? {
            outcome: 'matched',
            httpStatus: 200,
            data: { id: param.id },
          },
      ),
  );

  const updateOne = vi.fn(
    async ({
      recordId,
    }: {
      client: CoreApiClient;
      recordId: string;
      data: Record<string, unknown>;
    }) => {
      if (byId.get(recordId)?.updateFails === true) {
        throw new Error('update failed');
      }
    },
  );

  const updateManyStatus = vi.fn(async () => undefined);

  const buildMatchedData = vi.fn(
    async ({
      node,
    }: BuildMatchedDataArgs): Promise<{
      mappedData: Record<string, unknown>;
      persistData: Record<string, unknown>;
    }> => {
      if (byId.get(node.id)?.buildFails === true) {
        throw new Error('build failed');
      }

      return {
        mappedData: { mapped: node.id },
        persistData: { value: node.id },
      };
    },
  );

  const adapter: BatchEnrichmentAdapter<FakeNode, FakeData, FakeParams> = {
    objectNameSingular: 'Test',
    noIdentifierMessage: 'no identifier',
    chargeMatches: async (matchedCount) => {
      if (matchedCount === 0) {
        return;
      }

      await chargeCredits({
        creditsUsedMicro: matchedCount * FAKE_CREDITS_PER_MATCH_MICRO,
        operationType: 'CODE_EXECUTION',
        quantity: matchedCount,
        resourceContext: 'cognism/test',
      });
    },
    readRecords,
    extractParams: ({ node }) =>
      node.hasIdentifier ? { id: node.id } : undefined,
    enrichBatch,
    buildMatchedData,
    updateOne,
    updateManyStatus,
  };

  return {
    adapter,
    readRecords,
    enrichBatch,
    updateOne,
    updateManyStatus,
    buildMatchedData,
  };
};

const isPresent = <TValue>(value: TValue | undefined): value is TValue =>
  value !== undefined;

const records = (...ids: string[]) => ids.map((id) => ({ id }));

describe('runBatchEnrichment', () => {
  beforeEach(() => {
    vi.mocked(chargeCredits).mockClear();
  });

  it('reads every id in one call and enriches the set in one batch', async () => {
    const harness = buildHarness([{ id: 'a' }, { id: 'b' }]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(harness.readRecords).toHaveBeenCalledTimes(1);
    expect(harness.readRecords).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['a', 'b'],
    });
    expect(harness.enrichBatch).toHaveBeenCalledTimes(1);
    expect(harness.enrichBatch).toHaveBeenCalledWith([
      { id: 'a' },
      { id: 'b' },
    ]);
    expect(harness.updateOne).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({
      total: 2,
      matched: 2,
      errored: 0,
      success: true,
    });
  });

  it('writes NOT_FOUND and ERROR statuses with batched status updates', async () => {
    const harness = buildHarness([
      { id: 'a', outcome: { outcome: 'not_found', httpStatus: 404 } },
      { id: 'b', outcome: { outcome: 'not_found', httpStatus: 404 } },
      {
        id: 'c',
        outcome: { outcome: 'error', httpStatus: 500, message: 'boom' },
      },
    ]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b', 'c') },
      adapter: harness.adapter,
    });

    expect(harness.updateOne).not.toHaveBeenCalled();
    expect(harness.updateManyStatus).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['c'],
      data: {
        cognismEnrichmentStatus: 'ERROR',
        cognismLastEnrichedAt: expect.any(String),
      },
    });
    expect(harness.updateManyStatus).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['a', 'b'],
      data: {
        cognismEnrichmentStatus: 'NOT_FOUND',
        cognismLastEnrichedAt: expect.any(String),
      },
    });
    expect(result).toMatchObject({ notFound: 2, errored: 1, matched: 0 });
    expect(result.results.find((entry) => entry.recordId === 'c')?.error).toBe(
      'boom',
    );
  });

  it('skips no-identifier records before the Cognism call', async () => {
    const harness = buildHarness([
      { id: 'a', hasIdentifier: false },
      { id: 'b' },
    ]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(harness.enrichBatch).toHaveBeenCalledWith([{ id: 'b' }]);
    expect(result).toMatchObject({ skipped: 1, matched: 1 });
  });

  it('maps "Yes and overwrite" to overrideExistingValues and persisting', async () => {
    const harness = buildHarness([{ id: 'a' }]);

    await runBatchEnrichment({
      client: CLIENT,
      input: {
        records: records('a'),
        updateFields: UPDATE_FIELDS_OPTIONS.overwrite,
      },
      adapter: harness.adapter,
    });

    expect(harness.buildMatchedData).toHaveBeenCalledWith(
      expect.objectContaining({
        overrideExistingValues: true,
        shouldPersist: true,
      }),
    );
  });

  it('defaults to fill-empty persisting when updateFields is omitted', async () => {
    const harness = buildHarness([{ id: 'a' }]);

    await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a') },
      adapter: harness.adapter,
    });

    expect(harness.buildMatchedData).toHaveBeenCalledWith(
      expect.objectContaining({
        overrideExistingValues: false,
        shouldPersist: true,
      }),
    );
  });

  it('returns mapped data without writing anything when updateFields is "No"', async () => {
    const harness = buildHarness([
      { id: 'a' },
      { id: 'b', outcome: { outcome: 'not_found', httpStatus: 404 } },
    ]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: {
        records: records('a', 'b'),
        updateFields: UPDATE_FIELDS_OPTIONS.no,
      },
      adapter: harness.adapter,
    });

    expect(harness.buildMatchedData).toHaveBeenCalledWith(
      expect.objectContaining({ shouldPersist: false }),
    );
    expect(harness.updateOne).not.toHaveBeenCalled();
    expect(harness.updateManyStatus).not.toHaveBeenCalled();

    const matched = result.results.find((entry) => entry.recordId === 'a');
    expect(matched?.status).toBe('MATCHED');
    expect(matched?.updatedFields).toEqual([]);
    expect(matched?.data).toEqual({ mapped: 'a' });
    expect(result).toMatchObject({ matched: 1, notFound: 1 });
  });

  it('marks missing records as ERROR without enriching them', async () => {
    const harness = buildHarness([{ id: 'a' }, { id: 'b', exists: false }]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(harness.enrichBatch).toHaveBeenCalledWith([{ id: 'a' }]);
    expect(
      result.results.find((entry) => entry.recordId === 'b'),
    ).toMatchObject({
      status: 'ERROR',
      error: 'Test b not found',
    });
    expect(result).toMatchObject({ matched: 1, errored: 1 });
  });

  it('isolates a per-record matched update failure', async () => {
    const harness = buildHarness([{ id: 'a' }, { id: 'b', updateFails: true }]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(result.results.find((entry) => entry.recordId === 'a')?.status).toBe(
      'MATCHED',
    );
    expect(
      result.results.find((entry) => entry.recordId === 'b'),
    ).toMatchObject({
      status: 'ERROR',
      error: 'update failed',
    });
    expect(harness.updateManyStatus).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['b'],
      data: {
        cognismEnrichmentStatus: 'ERROR',
        cognismLastEnrichedAt: expect.any(String),
      },
    });
  });

  it('marks all attempted records as ERROR and writes the status when the batch Cognism call rejects', async () => {
    const harness = buildHarness([{ id: 'a' }, { id: 'b' }]);
    harness.enrichBatch.mockRejectedValueOnce(new Error('cognism down'));

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(result).toMatchObject({ errored: 2, matched: 0 });
    expect(result.results[0].error).toBe('cognism down');
    expect(harness.updateOne).not.toHaveBeenCalled();
    expect(harness.updateManyStatus).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['a', 'b'],
      data: {
        cognismEnrichmentStatus: 'ERROR',
        cognismLastEnrichedAt: expect.any(String),
      },
    });
  });

  it('isolates a record whose matched-data build throws', async () => {
    const harness = buildHarness([{ id: 'a' }, { id: 'b', buildFails: true }]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(result.results.find((entry) => entry.recordId === 'a')?.status).toBe(
      'MATCHED',
    );
    expect(
      result.results.find((entry) => entry.recordId === 'b'),
    ).toMatchObject({
      status: 'ERROR',
      error: 'build failed',
    });
    expect(harness.updateOne).toHaveBeenCalledTimes(1);
    expect(harness.updateManyStatus).toHaveBeenCalledWith({
      client: CLIENT,
      recordIds: ['b'],
      data: {
        cognismEnrichmentStatus: 'ERROR',
        cognismLastEnrichedAt: expect.any(String),
      },
    });
  });

  it('produces exactly one result per record with counts summing to the total', async () => {
    const harness = buildHarness([
      { id: 'matched' },
      { id: 'notfound', outcome: { outcome: 'not_found', httpStatus: 404 } },
      {
        id: 'errored',
        outcome: { outcome: 'error', httpStatus: 500, message: 'x' },
      },
      { id: 'skipped', hasIdentifier: false },
      { id: 'missing', exists: false },
    ]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: {
        records: records(
          'matched',
          'notfound',
          'errored',
          'skipped',
          'missing',
        ),
      },
      adapter: harness.adapter,
    });

    const recordIds = result.results.map((entry) => entry.recordId);
    expect(new Set(recordIds).size).toBe(recordIds.length);
    expect(result.results).toHaveLength(result.total);
    expect(
      result.matched + result.notFound + result.skipped + result.errored,
    ).toBe(result.total);
    expect(result).toMatchObject({
      total: 5,
      matched: 1,
      notFound: 1,
      errored: 2,
      skipped: 1,
      success: false,
    });
  });

  it('deduplicates record ids', async () => {
    const harness = buildHarness([{ id: 'a' }]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'a') },
      adapter: harness.adapter,
    });

    expect(harness.enrichBatch).toHaveBeenCalledWith([{ id: 'a' }]);
    expect(result.total).toBe(1);
  });

  it('chunks large id sets into separate read and Cognism calls', async () => {
    const ids = Array.from({ length: 30 }, (_unused, index) => `r${index}`);
    const harness = buildHarness(ids.map((id) => ({ id })));

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: ids.map((id) => ({ id })) },
      adapter: harness.adapter,
    });

    expect(harness.readRecords).toHaveBeenCalledTimes(2);
    expect(harness.enrichBatch).toHaveBeenCalledTimes(2);
    expect(result.matched).toBe(30);
  });

  it('bills only matched outcomes after the Cognism call', async () => {
    const harness = buildHarness([
      { id: 'a' },
      { id: 'b' },
      { id: 'c', outcome: { outcome: 'not_found', httpStatus: 404 } },
      { id: 'd', outcome: { outcome: 'error', httpStatus: 500, message: 'x' } },
      { id: 'e', hasIdentifier: false },
    ]);

    await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b', 'c', 'd', 'e') },
      adapter: harness.adapter,
    });

    expect(chargeCredits).toHaveBeenCalledExactlyOnceWith({
      creditsUsedMicro: 2 * FAKE_CREDITS_PER_MATCH_MICRO,
      operationType: 'CODE_EXECUTION',
      quantity: 2,
      resourceContext: 'cognism/test',
    });
  });

  it('does not bill when no record matches', async () => {
    const harness = buildHarness([
      { id: 'a', outcome: { outcome: 'not_found', httpStatus: 404 } },
      { id: 'b', hasIdentifier: false },
    ]);

    await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a', 'b') },
      adapter: harness.adapter,
    });

    expect(chargeCredits).not.toHaveBeenCalled();
  });

  it('still bills a match whose record write fails', async () => {
    const harness = buildHarness([{ id: 'a', updateFails: true }]);

    await runBatchEnrichment({
      client: CLIENT,
      input: { records: records('a') },
      adapter: harness.adapter,
    });

    expect(chargeCredits).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        creditsUsedMicro: FAKE_CREDITS_PER_MATCH_MICRO,
        quantity: 1,
      }),
    );
  });

  it('bills each chunk separately', async () => {
    const ids = Array.from({ length: 30 }, (_unused, index) => `r${index}`);
    const harness = buildHarness(ids.map((id) => ({ id })));

    await runBatchEnrichment({
      client: CLIENT,
      input: { records: ids.map((id) => ({ id })) },
      adapter: harness.adapter,
    });

    expect(chargeCredits).toHaveBeenCalledTimes(2);
    expect(chargeCredits).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        creditsUsedMicro: 25 * FAKE_CREDITS_PER_MATCH_MICRO,
        quantity: 25,
      }),
    );
    expect(chargeCredits).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        creditsUsedMicro: 5 * FAKE_CREDITS_PER_MATCH_MICRO,
        quantity: 5,
      }),
    );
  });

  it('returns an empty summary when there are no records', async () => {
    const harness = buildHarness([]);

    const result = await runBatchEnrichment({
      client: CLIENT,
      input: { records: [] },
      adapter: harness.adapter,
    });

    expect(harness.readRecords).not.toHaveBeenCalled();
    expect(result).toEqual({
      success: true,
      total: 0,
      matched: 0,
      notFound: 0,
      skipped: 0,
      errored: 0,
      results: [],
    });
  });
});
