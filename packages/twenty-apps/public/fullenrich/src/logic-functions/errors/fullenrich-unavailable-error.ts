export class FullEnrichUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FullEnrichUnavailableError';
  }
}
