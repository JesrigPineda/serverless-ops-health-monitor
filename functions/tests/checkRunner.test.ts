import { afterEach, describe, expect, it, vi } from "vitest";
import { runTargetCheck } from "../src/services/checkRunner.js";
import type { TargetConfig } from "../src/types/check.js";

const target: TargetConfig = {
  id: "demo-target",
  name: "Demo Target",
  url: "https://example.com",
  method: "GET",
  timeoutMs: 500,
  expectedStatusCodes: [200],
  scheduleTier: "critical"
};

describe("runTargetCheck", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns ok when the response matches the expected status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 200
      })
    );

    const result = await runTargetCheck(target, "manual", "corr-1");

    expect(result.ok).toBe(true);
    expect(result.failureReason).toBeNull();
    expect(result.statusCode).toBe(200);
  });

  it("classifies network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("socket hang up")));

    const result = await runTargetCheck(target, "scheduled", "corr-2");

    expect(result.ok).toBe(false);
    expect(result.failureReason).toBe("network");
    expect(result.errorMessage).toContain("socket hang up");
  });
});
