import type { TargetConfig } from "../types/check.js";

const defaultTargets: TargetConfig[] = [
  {
    id: "stripe-webhook",
    name: "Stripe Webhook",
    url: "https://example.com",
    method: "GET",
    timeoutMs: 4000,
    expectedStatusCodes: [200],
    scheduleTier: "critical"
  },
  {
    id: "erp-sync-api",
    name: "ERP Sync API",
    url: "https://httpbin.org/status/500",
    method: "GET",
    timeoutMs: 4000,
    expectedStatusCodes: [200],
    scheduleTier: "critical"
  },
  {
    id: "internal-catalog",
    name: "Internal Catalog",
    url: "https://httpbin.org/delay/5",
    method: "GET",
    timeoutMs: 1500,
    expectedStatusCodes: [200],
    scheduleTier: "standard"
  }
];

const parseTargetsFromEnv = (): TargetConfig[] | null => {
  const raw = process.env.TARGETS_JSON;
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as TargetConfig[];
    return parsed;
  } catch {
    return null;
  }
};

export const getConfiguredTargets = (): TargetConfig[] => parseTargetsFromEnv() ?? defaultTargets;

export const getTargetById = (targetId: string): TargetConfig | undefined =>
  getConfiguredTargets().find((target) => target.id === targetId);
