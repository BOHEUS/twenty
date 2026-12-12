import { beforeEach, describe, expect, it, vi } from 'vitest';

import { COGNISM_PERSON_MATCH_VIEWS } from 'src/constants/cognism-match-views';
import { enrichPeople } from 'src/logic-functions/utils/enrich-people';
import { runCognismEnrichment } from 'src/logic-functions/utils/run-cognism-enrichment';

vi.mock('src/logic-functions/utils/run-cognism-enrichment', () => ({
  runCognismEnrichment: vi.fn(() => Promise.resolve([])),
}));

const runCognismEnrichmentMock = vi.mocked(runCognismEnrichment);

describe('enrichPeople', () => {
  beforeEach(() => {
    runCognismEnrichmentMock.mockClear();
  });

  it('sends each record to person match with the new API field names', async () => {
    await enrichPeople([
      { email: 'jane@acme.com', minMatchScore: 80 },
      { cognismId: 'abc' },
      {
        firstName: 'Jane',
        lastName: 'Doe',
        accountName: 'Acme',
        accountDomain: 'acme.com',
        linkedinUrl: 'linkedin.com/in/jane',
      },
    ]);

    expect(runCognismEnrichmentMock).toHaveBeenCalledExactlyOnceWith({
      path: '/persons/match',
      views: COGNISM_PERSON_MATCH_VIEWS,
      requests: [
        { criteria: { email: 'jane@acme.com' }, minMatchScore: 80 },
        { criteria: { uuid: 'abc' }, minMatchScore: undefined },
        {
          criteria: {
            linkedInUrl: 'linkedin.com/in/jane',
            firstName: 'Jane',
            lastName: 'Doe',
            companyName: 'Acme',
            companyWebsites: ['acme.com'],
          },
          minMatchScore: undefined,
        },
      ],
    });
  });
});
