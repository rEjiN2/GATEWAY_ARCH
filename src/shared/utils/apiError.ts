export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly isOperational: boolean = true,
    public readonly errors?: unknown
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}
