import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { attachLushaSignals } from 'src/logic-functions/utils/attach-lusha-signals';
import { callLushaApi } from 'src/logic-functions/utils/call-lusha-api';

vi.mock('src/logic-functions/utils/call-lusha-api', () => ({
  callLushaApi: vi.fn(),
}));

const ENRICH_RESULT = {
  success: true as const,
  data: [{ id: '4389064624', firstName: 'Ada' }, { id: '4389064654' }],
  creditsCharged: 2,
};

describe('attachLushaSignals', () => {
  beforeEach(() => {
    process.env.LUSHA_FETCH_SIGNALS = 'true';
  });

  afterEach(() => {
    delete process.env.LUSHA_FETCH_SIGNALS;
    vi.mocked(callLushaApi).mockReset();
  });

  it('attaches the signals of each matched record and adds their cost', async () => {
    vi.mocked(callLushaApi).mockResolvedValueOnce({
      success: true,
      data: [
        {
          id: '4389064624',
          companyChange: [
            {
              id: 's1',
              signalDate: '2025-02-01',
              previousCompany: 'ZoomInfo',
              newCompany: 'Lusha',
            },
          ],
          promotion: [],
        },
        { id: '4389064654', companyChange: [], promotion: [] },
      ],
      creditsCharged: 1,
    });

    const result = await attachLushaSignals({
      path: '/contacts/signals',
      apiKey: 'key',
      enrichResult: ENRICH_RESULT,
    });

    expect(callLushaApi).toHaveBeenCalledWith({
      path: '/contacts/signals',
      apiKey: 'key',
      body: { ids: ['4389064624', '4389064654'], signalTypes: ['allSignals'] },
    });
    expect(result).toEqual({
      success: true,
      data: [
        {
          id: '4389064624',
          firstName: 'Ada',
          signals: {
            companyChange: [
              {
                id: 's1',
                signalDate: '2025-02-01',
                previousCompany: 'ZoomInfo',
                newCompany: 'Lusha',
              },
            ],
          },
        },
        { id: '4389064654' },
      ],
      creditsCharged: 3,
    });
  });

  it('keeps the enrichment when the signals call fails', async () => {
    vi.mocked(callLushaApi).mockResolvedValueOnce({
      success: false,
      error: 'Forbidden',
      isAccountFailure: false,
    });

    expect(
      await attachLushaSignals({
        path: '/companies/signals',
        apiKey: 'key',
        enrichResult: ENRICH_RESULT,
      }),
    ).toBe(ENRICH_RESULT);
  });

  it('does not call Lusha while the setting is off', async () => {
    delete process.env.LUSHA_FETCH_SIGNALS;

    await attachLushaSignals({
      path: '/contacts/signals',
      apiKey: 'key',
      enrichResult: ENRICH_RESULT,
    });

    expect(callLushaApi).not.toHaveBeenCalled();
  });
});
