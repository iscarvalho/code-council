import "server-only";
import OpenAI from "openai";
import type { FinishReason, LLMProvider, ProviderId } from "./types";
import { DEFAULT_MAX_TOKENS } from "./types";

interface Options {
  id: ProviderId;
  apiKey: string;
  model: string;
  baseURL?: string;
  maxTokensParam?: "max_tokens" | "max_completion_tokens";
  /** Provider-specific fields merged into every request body. */
  extraBody?: Record<string, unknown>;
}

export function createOpenAICompatibleProvider(opts: Options): LLMProvider {
  const client = new OpenAI({ apiKey: opts.apiKey, baseURL: opts.baseURL });
  const tokensParam = opts.maxTokensParam ?? "max_tokens";

  return {
    id: opts.id,
    model: opts.model,
    async generate({ system, messages, maxTokens = DEFAULT_MAX_TOKENS, temperature, json, signal }) {
      const start = performance.now();

      const params: OpenAI.Chat.ChatCompletionCreateParamsNonStreaming = {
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
      };
      const res = await client.chat.completions.create(
        { ...params, ...opts.extraBody } as OpenAI.Chat.ChatCompletionCreateParamsNonStreaming,
        { signal },
      );
      const choice = res.choices[0];

      return {
        text: choice?.message?.content ?? "",
        provider: opts.id,
        model: opts.model,
        finishReason: toFinishReason(choice?.finish_reason),
        usage: {
          inputTokens: res.usage?.prompt_tokens ?? 0,
          outputTokens: res.usage?.completion_tokens ?? 0,
        },
        latencyMs: Math.round(performance.now() - start),
      };
    },
  };
}

function toFinishReason(reason: string | null | undefined): FinishReason {
  if (reason === "stop") return "stop";
  if (reason === "length") return "length";
  return "other";
}
