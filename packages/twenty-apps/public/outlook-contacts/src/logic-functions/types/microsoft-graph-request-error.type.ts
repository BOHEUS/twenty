export class MicrosoftGraphRequestError extends Error {
  readonly status: number;

  constructor({ status, message }: { status: number; message: string }) {
    super(message);
    this.name = 'MicrosoftGraphRequestError';
    this.status = status;
  }
}
