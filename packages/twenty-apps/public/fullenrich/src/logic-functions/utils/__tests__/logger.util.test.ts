import { afterEach, describe, expect, it, vi } from 'vitest';

import { logger } from 'src/logic-functions/utils/logger.util';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('logger', () => {
  it('should prefix messages with the app name', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.info('Enqueued 2 job(s).');

    expect(log).toHaveBeenCalledWith('[fullenrich] Enqueued 2 job(s).');
  });

  it.each([new Error('Invalid value'), 'Invalid value'])(
    'should append the cause of an error',
    (cause) => {
      const error = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      logger.error('Failed to update person 1', cause);

      expect(error).toHaveBeenCalledWith(
        '[fullenrich] Failed to update person 1: Invalid value',
      );
    },
  );
});
