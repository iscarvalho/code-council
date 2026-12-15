import "server-only";
import { getProviderEnv } from "@/lib/env";
import { createAnthropicProvider } from "./anthropic";
import { createOpenAICompatibleProvider } from "./openai";
import type { LLMProvider, ProviderId } from "./types";

const factories: Record<ProviderId, () => LLMProvider> = {
  anthropic: () => createAnthropicProvider(getProviderEnv("anthropic")),
  openai: () =>
    createOpenAICompatibleProvider({
      id: "openai",
      ...getProviderEnv("openai"),
      maxTokensParam: "max_completion_tokens",
    }),
  deepseek: () =>
    createOpenAICompatibleProvider({
      id: "deepseek",
      ...getProviderEnv("deepseek"),
      baseURL: "https://api.deepseek.com",
      // Current DeepSeek models think by default, and the reasoning counts against
      // max_tokens: the developer's JSON got cut off. The old `deepseek-chat` was the
      // non-thinking mode; this keeps that behaviour on any DeepSeek model.
      extraBody: { thinking: { type: "disabled" } },
    }),
};

const cache = new Map<ProviderId, LLMProvider>();

/**
 * Creates the provider on first use. Throws `ProviderNotConfiguredError` if its
 * key or model is missing, so unused providers need no configuration.
 */
export function getProvider(id: ProviderId): LLMProvider {
  let provider = cache.get(id);
  if (!provider) {
    provider = factories[id]();
    cache.set(id, provider);
  }
  return provider;
}

export * from "./types";
