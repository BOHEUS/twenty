// A job takes up to 42 of the 500 requests a minute that all workspaces share
export const SAVES_PER_JOB = 40;

export const SAVE_ENRICHMENT_LIMITER = { max: 5, durationMs: 60_000 };

export const SAVE_ENRICHMENT_MAX_ATTEMPTS = 5;

export const SAVE_ENRICHMENT_RETRY_DELAY_MS = 120_000;
