import axios from "axios";
import { isRecord } from "@/lib/api";

export class ApiError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(message: string, status = 0, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const GENERIC_MESSAGES: Record<number, string> = {
  400: "The request could not be processed.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource was not found.",
  409: "This action conflicts with the current state.",
  422: "Please check the submitted information.",
  429: "Too many requests. Please try again shortly.",
  500: "The server encountered an error. Please try again.",
};

export function extractErrorMessage(payload: unknown): string | null {
  if (!payload) return null;
  if (typeof payload === "string" && payload.trim()) return payload;
  if (!isRecord(payload)) return null;

  if (typeof payload.message === "string" && payload.message.trim()) return payload.message;
  if (typeof payload.error === "string" && payload.error.trim()) return payload.error;

  const errors = payload.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first = errors[0];
    if (typeof first === "string") return first;
    if (isRecord(first) && typeof first.message === "string") return first.message;
  }
  if (isRecord(errors)) {
    const firstValue = Object.values(errors)[0];
    if (typeof firstValue === "string") return firstValue;
    if (Array.isArray(firstValue) && typeof firstValue[0] === "string") return firstValue[0];
  }

  return null;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const message =
      extractErrorMessage(error.response?.data) ??
      (status ? GENERIC_MESSAGES[status] : undefined) ??
      (error.code === "ECONNABORTED"
        ? "The request timed out. Please try again."
        : error.message) ??
      "Something went wrong";
    return new ApiError(message, status, error.response?.data);
  }

  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError("Something went wrong");
}
