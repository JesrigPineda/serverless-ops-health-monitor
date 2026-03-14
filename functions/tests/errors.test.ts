import { describe, expect, it } from "vitest";
import { classifyFailure, TimeoutError } from "../src/utils/errors.js";

describe("classifyFailure", () => {
  it("classifies timeout errors", () => {
    expect(classifyFailure(null, new TimeoutError())).toBe("timeout");
  });

  it("classifies 5xx responses", () => {
    expect(classifyFailure(503, null)).toBe("http_5xx");
  });

  it("classifies 4xx responses", () => {
    expect(classifyFailure(404, null)).toBe("http_4xx");
  });
});
