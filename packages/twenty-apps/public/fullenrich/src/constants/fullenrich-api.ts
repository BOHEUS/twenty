const FULLENRICH_API_BASE_URL = 'https://app.fullenrich.com/api/v2';

export const FULLENRICH_BULK_ENRICH_URL = `${FULLENRICH_API_BASE_URL}/contact/enrich/bulk`;

export const FULLENRICH_REVERSE_EMAIL_BULK_URL = `${FULLENRICH_API_BASE_URL}/contact/reverse/email/bulk`;

export const FULLENRICH_COMPANY_LOOKUP_URL = `${FULLENRICH_API_BASE_URL}/company/lookup`;

export const FULLENRICH_MAX_CONTACTS_PER_REQUEST = 100;

// company lookup takes one company per call
export const FULLENRICH_COMPANY_LOOKUP_CONCURRENCY = 5;

export const FULLENRICH_SIGNATURE_HEADER = 'x-signature-sha1';
