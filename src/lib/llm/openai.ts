import "server-only";
import OpenAI from "openai";
import type { LLMProvider, ProviderId } from "./types";

interface Options {
  id: ProviderId;
  apiKey: string;
  model: string;
  baseURL?: string;
  maxTokensParam?: "max_tokens" | "max_completion_tokens";
}

export function createOpenAICompatibleProvider(opts: Options): LLMProvider {
  const client = new OpenAI({ apiKey: opts.apiKey, baseURL: opts.baseURL });
  const tokensParam = opts.maxTokensParam ?? "max_tokens";

  return {
    id: opts.id,
    model: opts.model,
    async generate({ system, messages, maxTokens = 4096, temperature, json }) {
      const start = performance.now();

      const res = await client.chat.completions.create({
        model: opts.model,
        messages: [
          ...(system ? [{ role: "system" as const, content: system }] : []),
          ...messages,
        ],
        ...(tokensParam === "max_completion_tokens"
          ? { max_completion_tokens: maxTokens }
          : { max_tokens: maxTokens }),
        ...(temperature !== undefined && { temperature }),
        ...(json && { response_format: { type: "json_object" as const } }),
      });

      return {
        text: res.choices[0]?.message?.content ?? "",
        provider: opts.id,
        model: opts.model,
        usage: {
          inputTokens: res.usage?.prompt_tokens ?? 0,
          outputTokens: res.usage?.completion_tokens ?? 0,
        },
        latencyMs: Math.round(performance.now() - start),
      };
    },
  };
}