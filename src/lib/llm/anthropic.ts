import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { FinishReason, LLMProvider } from "./types";
import { DEFAULT_MAX_TOKENS } from "./types";

interface Options {
  apiKey: string;
  model: string;
}

export function createAnthropicProvider({ apiKey, model }: Options): LLMProvider {
  const client = new Anthropic({ apiKey });

  return {
    id: "anthropic",
    model,
    async generate({ system, messages, maxTokens = DEFAULT_MAX_TOKENS, temperature, signal }) {
      const start = performance.now();

      const res = await client.messages.create(
        {
          model,
          max_tokens: maxTokens,
          system,
          messages,
          ...(temperature !== undefined && { temperature }),
        },
        { signal },
      );

      const text = res.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");

      return {
        text,
        provider: "anthropic",
        model,
        finishReason: toFinishReason(res.stop_reason),
        usage: {
          inputTokens: res.usage.input_tokens,
          outputTokens: res.usage.output_tokens,
        },
        latencyMs: Math.round(performance.now() - start),
      };
    },
  };
}

function toFinishReason(reason: Anthropic.StopReason | null): FinishReason {
  switch (reason) {
    case "end_turn":
    case "stop_sequence":
      return "stop";
    case "max_tokens":
    case "model_context_window_exceeded":
      return "length";
    default:
      return "other";
  }
}
