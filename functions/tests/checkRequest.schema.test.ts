import { describe, expect, it } from "vitest";
import { checkRequestSchema } from "../src/schemas/checkRequest.schema.js";

describe("checkRequestSchema", () => {
  it("accepts a valid target id", () => {
    const parsed = checkRequestSchema.parse({ targetId: "stripe-webhook" });
    expect(parsed.targetId).toBe("stripe-webhook");
  });

  it("rejects an empty target id", () => {
    const result = checkRequestSchema.safeParse({ targetId: "" });
    expect(result.success).toBe(false);
  });
});
