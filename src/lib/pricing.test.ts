import { describe, expect, it } from "vitest";
import { callCost, formatCost, totalCost } from "./pricing";

const usage = { inputTokens: 1_000_000, outputTokens: 500_000 };

describe("pricing", () => {
  it("prices a call by its model", () => {
    // gpt-4o-mini: $0.15 in, $0.60 out per 1M tokens
    expect(callCost({ model: "gpt-4o-mini", usage })).toBeCloseTo(0.45);
  });

  it("returns null for a model with no known price", () => {
    expect(callCost({ model: "some-unknown-model", usage })).toBeNull();
  });

  it("sums known costs and turns unknown if any call is unpriced", () => {
    const known = { model: "gpt-4o-mini", usage };
    expect(totalCost([known, known])).toBeCloseTo(0.9);
    expect(totalCost([known, { model: "some-unknown-model", usage }])).toBeNull();
    expect(totalCost([])).toBe(0);
  });

  it("formats unknown cost instead of showing $0", () => {
    expect(formatCost(null)).toBe("cost unknown");
    expect(formatCost(0.12345)).toBe("$0.1235");
  });
});
