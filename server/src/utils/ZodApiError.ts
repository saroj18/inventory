import type { ZodIssue } from 'zod';
import { HTTP } from '../constants/httpStatus.js';
import { ApiError } from './ApiError.js';

export class ZodApiError extends ApiError {
  public readonly issues: ZodIssue[];

  constructor(issues: ZodIssue[]) {
    super('Validation failed', HTTP.BAD_REQUEST, issues);

    this.name = 'ZodApiError';

    this.issues = issues;
  }
}
