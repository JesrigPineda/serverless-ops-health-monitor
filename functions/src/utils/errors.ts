import type { FailureReason } from "../types/check.js";

export class TimeoutError extends Error {
  constructor(message = "Request timed out") {
    super(message);
    this.name = "TimeoutError";
  }
}

export const classifyFailure = (statusCode: number | null, error: unknown): FailureReason => {
  if (error instanceof TimeoutError) {
    return "timeout";
  }

  if (typeof statusCode === "number" && statusCode >= 500) {
    return "http_5xx";
  }

  if (typeof statusCode === "number" && statusCode >= 400) {
    return "http_4xx";
  }

  if (error instanceof Error) {
    return "network";
  }

  return "unknown";
};
