
export interface ValidationError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ValidationError[];

  constructor(
    statusCode: number,
    message: string,
    errors?: ValidationError[]
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;

    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}
