import { describe, expect, it } from 'vitest';

import { buildEnrichmentSnackbarParams } from 'src/front-components/utils/build-enrichment-snackbar-params.util';

describe('buildEnrichmentSnackbarParams', () => {
  it('should report the reason an enrichment was rejected', () => {
    expect(
      buildEnrichmentSnackbarParams({ error: 'Missing API key' }),
    ).toMatchObject({ variant: 'error', detailedMessage: 'Missing API key' });
  });

  it('should confirm how many records are being enriched', () => {
    expect(
      buildEnrichmentSnackbarParams({ queuedCount: 1, skippedCount: 0 }),
    ).toEqual({ message: 'Enriching 1 record...', variant: 'success' });
  });

  it('should warn about skipped records', () => {
    expect(
      buildEnrichmentSnackbarParams({ queuedCount: 2, skippedCount: 1 }),
    ).toEqual({
      message: 'Enriching 2 records...',
      variant: 'warning',
      detailedMessage: 'Skipped 1 record without a domain or LinkedIn URL',
    });
  });

  it('should not claim success when every record was skipped', () => {
    expect(
      buildEnrichmentSnackbarParams({ queuedCount: 0, skippedCount: 3 })
        .variant,
    ).toBe('warning');
  });
});
