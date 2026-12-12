import { beforeEach, describe, expect, it, vi } from 'vitest';

import { COGNISM_COMPANY_MATCH_VIEWS } from 'src/constants/cognism-match-views';
import { enrichCompanies } from 'src/logic-functions/utils/enrich-companies';
import { runCognismEnrichment } from 'src/logic-functions/utils/run-cognism-enrichment';

vi.mock('src/logic-functions/utils/run-cognism-enrichment', () => ({
  runCognismEnrichment: vi.fn(() => Promise.resolve([])),
}));

const runCognismEnrichmentMock = vi.mocked(runCognismEnrichment);

describe('enrichCompanies', () => {
  beforeEach(() => {
    runCognismEnrichmentMock.mockClear();
  });

  it('sends each record to company match with the new API field names', async () => {
    await enrichCompanies([
      { domain: 'acme.com', minMatchScore: 70 },
      { cognismId: 'abc' },
    ]);

    expect(runCognismEnrichmentMock).toHaveBeenCalledExactlyOnceWith({
      path: '/companies/match',
      views: COGNISM_COMPANY_MATCH_VIEWS,
      requests: [
        { criteria: { websites: ['acme.com'] }, minMatchScore: 70 },
        { criteria: { uuid: 'abc' }, minMatchScore: undefined },
      ],
    });
  });
});
