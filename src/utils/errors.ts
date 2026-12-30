export class AtmosphericApiError extends Error {
  public readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'AtmosphericApiError';
    this.statusCode = statusCode;
  }
}
