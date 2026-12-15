import { describe, expect, it } from "vitest";
import { agentsConfig, defaultsFor } from "./config";

describe("defaultsFor", () => {
  it("keeps the configured defaults when every provider is available", () => {
    expect(defaultsFor(["anthropic", "openai", "deepseek"])).toEqual(agentsConfig);
  });

  it("falls back to the first available provider for a role whose default is missing", () => {
    expect(defaultsFor(["deepseek"])).toEqual({ planner: "deepseek", developer: "deepseek", reviewer: "deepseek" });
    // Defaults are planner: deepseek, developer: openai, reviewer: anthropic.
    expect(defaultsFor(["anthropic", "deepseek"])).toEqual({
      planner: "deepseek",
      developer: "anthropic",
      reviewer: "anthropic",
    });
  });

  it("returns null when no provider is configured", () => {
    expect(defaultsFor([])).toBeNull();
  });
});
