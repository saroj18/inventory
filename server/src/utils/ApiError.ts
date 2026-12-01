import { HTTP } from '../constants/httpStatus.js';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors?: unknown;

  constructor(
    message: string,
    statusCode: number = HTTP.BAD_REQUEST,
    errors?: unknown,
  ) {
    super(message);

    this.name = new.target.name;

    this.statusCode = statusCode;

    this.errors = errors;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
