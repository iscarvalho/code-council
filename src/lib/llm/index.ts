import "server-only";
import { env } from "@/lib/env";
import { createAnthropicProvider } from "./anthropic";
import { createOpenAICompatibleProvider } from "./openai";
import type { LLMProvider, ProviderId } from "./types";

const providers: Record<ProviderId, LLMProvider> = {
  anthropic: createAnthropicProvider({
    apiKey: env.ANTHROPIC_API_KEY,
    model: env.ANTHROPIC_MODEL,
  }),
  openai: createOpenAICompatibleProvider({
    id: "openai",
    apiKey: env.OPENAI_API_KEY,
    model: env.OPENAI_MODEL,
    maxTokensParam: "max_completion_tokens",
  }),
  deepseek: createOpenAICompatibleProvider({
    id: "deepseek",
    apiKey: env.DEEPSEEK_API_KEY,
    model: env.DEEPSEEK_MODEL,
    baseURL: "https://api.deepseek.com",
  }),
};

export function getProvider(id: ProviderId): LLMProvider {
  return providers[id];
}

export * from "./types";