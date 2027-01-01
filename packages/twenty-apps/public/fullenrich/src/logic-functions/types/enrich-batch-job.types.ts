export const ENRICHMENT_REQUEST_TYPES = [
  'contact-enrichment',
  'reverse-email-lookup',
] as const;

export type EnrichmentRequestType = (typeof ENRICHMENT_REQUEST_TYPES)[number];

export type EnrichBatchJobPayload = {
  recordIds: string[];
  requestType: EnrichmentRequestType;
  attempt: number;
};
