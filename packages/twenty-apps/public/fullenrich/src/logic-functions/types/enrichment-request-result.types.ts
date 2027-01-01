export type EnrichmentRequestResult =
  | { queuedCount: number; skippedCount: number }
  | { error: string };
