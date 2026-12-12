// Cognism matches one record per call, so this only bounds how many records a
// chunk reads, matches and writes before the next one starts.
export const COGNISM_ENRICH_BATCH_SIZE = 25;
