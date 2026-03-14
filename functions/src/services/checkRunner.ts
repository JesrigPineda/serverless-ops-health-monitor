import { elapsedMs, nowIso } from "../utils/timing.js";
import { classifyFailure, TimeoutError } from "../utils/errors.js";
import type { CheckResult, TargetConfig } from "../types/check.js";

const buildRequestInit = (target: TargetConfig): RequestInit => {
  const init: RequestInit = {
    method: target.method,
    headers: target.headers
  };

  if (target.body) {
    init.body = target.body;
  }

  return init;
};

export const runTargetCheck = async (
  target: TargetConfig,
  source: "manual" | "scheduled",
  correlationId: string
): Promise<CheckResult> => {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), target.timeoutMs);

  let statusCode: number | null = null;
  let errorMessage: string | null = null;
  let failureReason: CheckResult["failureReason"] = null;
  let ok = false;

  try {
    const response = await fetch(target.url, {
      ...buildRequestInit(target),
      signal: controller.signal
    });

    statusCode = response.status;
    ok = target.expectedStatusCodes.includes(response.status);

    if (!ok) {
      failureReason = classifyFailure(statusCode, null);
      errorMessage = `Unexpected status code: ${response.status}`;
    }
  } catch (error) {
    const normalizedError = error instanceof DOMException && error.name === "AbortError" ? new TimeoutError() : error;
    failureReason = classifyFailure(statusCode, normalizedError);
    errorMessage = normalizedError instanceof Error ? normalizedError.message : "Unexpected error";
  } finally {
    clearTimeout(timeout);
  }

  return {
    targetId: target.id,
    targetName: target.name,
    url: target.url,
    method: target.method,
    ok,
    statusCode,
    latencyMs: elapsedMs(startedAt),
    failureReason,
    errorMessage,
    source,
    checkedAt: nowIso(),
    correlationId
  };
};
