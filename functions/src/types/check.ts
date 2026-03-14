export type FailureReason = "timeout" | "http_4xx" | "http_5xx" | "network" | "unknown";

export interface TargetConfig {
  id: string;
  name: string;
  url: string;
  method: "GET" | "POST";
  timeoutMs: number;
  expectedStatusCodes: number[];
  scheduleTier: "critical" | "standard";
  headers?: Record<string, string>;
  body?: string;
}

export interface CheckResult {
  targetId: string;
  targetName: string;
  url: string;
  method: string;
  ok: boolean;
  statusCode: number | null;
  latencyMs: number;
  failureReason: FailureReason | null;
  errorMessage: string | null;
  source: "manual" | "scheduled";
  checkedAt: string;
  correlationId: string;
}

export interface IncidentRecord {
  targetId: string;
  targetName: string;
  severity: "high" | "medium";
  reason: FailureReason;
  statusCode: number | null;
  errorMessage: string | null;
  sourceCheckId: string;
  createdAt: string;
  correlationId: string;
}
