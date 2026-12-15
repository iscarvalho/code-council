import { afterEach, describe, expect, it, vi } from "vitest";

const VARS = [
  "ANTHROPIC_API_KEY",
  "ANTHROPIC_MODEL",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
  "DEEPSEEK_API_KEY",
  "DEEPSEEK_MODEL",
];

/** `env` is parsed at import time, so each case sets the variables and re-imports. */
async function loadEnv(vars: Record<string, string>) {
  for (const name of VARS) vi.stubEnv(name, vars[name] ?? "");
  vi.resetModules();
  return import("./env");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getProviderEnv", () => {
  it("returns the key and model of a configured provider", async () => {
    const { getProviderEnv } = await loadEnv({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_MODEL: "deepseek-flash",
    });

    expect(getProviderEnv("deepseek")).toEqual({ apiKey: "sk-test", model: "deepseek-flash" });
  });

  it("names every missing variable of an unconfigured provider", async () => {
    const { getProviderEnv, ProviderNotConfiguredError } = await loadEnv({});

    const error = (() => {
      try {
        getProviderEnv("openai");
      } catch (e) {
        return e;
      }
    })();

    expect(error).toBeInstanceOf(ProviderNotConfiguredError);
    expect(error).toMatchObject({ provider: "openai", missing: ["OPENAI_API_KEY", "OPENAI_MODEL"] });
  });

  it("treats a blank value as unset", async () => {
    const { getProviderEnv } = await loadEnv({
      ANTHROPIC_API_KEY: "sk-test",
      ANTHROPIC_MODEL: "   ",
    });

    expect(() => getProviderEnv("anthropic")).toThrow(/ANTHROPIC_MODEL/);
  });

  it("does not need unused providers to be configured", async () => {
    const { getProviderEnv } = await loadEnv({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_MODEL: "deepseek-flash",
    });

    expect(() => getProviderEnv("deepseek")).not.toThrow();
  });
});

describe("configuredProviders", () => {
  it("lists only providers with both key and model set", async () => {
    const { configuredProviders } = await loadEnv({
      ANTHROPIC_API_KEY: "sk-a",
      ANTHROPIC_MODEL: "claude-sonnet-5-5",
      OPENAI_API_KEY: "sk-o",
      DEEPSEEK_MODEL: "deepseek-flash",
    });

    expect(configuredProviders()).toEqual(["anthropic"]);
  });
});
