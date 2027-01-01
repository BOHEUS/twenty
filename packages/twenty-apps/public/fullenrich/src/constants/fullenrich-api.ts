const FULLENRICH_API_BASE_URL = 'https://app.fullenrich.com/api/v2';

// Without silentFail, one invalid contact rejects the whole bulk request
export const FULLENRICH_BULK_ENRICH_URL = `${FULLENRICH_API_BASE_URL}/contact/enrich/bulk?silentFail=true`;

export const FULLENRICH_REVERSE_EMAIL_BULK_URL = `${FULLENRICH_API_BASE_URL}/contact/reverse/email/bulk?silentFail=true`;

export const FULLENRICH_COMPANY_LOOKUP_URL = `${FULLENRICH_API_BASE_URL}/company/lookup`;

export const FULLENRICH_MAX_CONTACTS_PER_REQUEST = 100;

// FullEnrich allows 60 requests a minute across all endpoints, so the two
// limiters together stay below it
export const FULLENRICH_BULK_REQUEST_LIMITER = { max: 30, durationMs: 60_000 };

export const FULLENRICH_COMPANY_LOOKUP_LIMITER = {
  max: 25,
  durationMs: 60_000,
};

export const FULLENRICH_MAX_ATTEMPTS = 5;

// Outlasts both the one-minute rate limit window and a typical enrichment, which
// FullEnrich only deduplicates, and does not bill again, once it has completed
export const FULLENRICH_RETRY_DELAY_MS = 120_000;

export const FULLENRICH_SIGNATURE_HEADER = 'x-signature-sha1';
