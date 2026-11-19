import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { LLMProvider } from "./types";

interface Options {
  apiKey: string;
  model: string;
}

export function createAnthropicProvider({ apiKey, model }: Options): LLMProvider {
  const client = new Anthropic({ apiKey });

  return {
    id: "anthropic",
    model,
    async generate({ system, messages, maxTokens = 4096, temperature }) {
      const start = performance.now();

      const res = await client.messages.create({
        model,
        max_tokens: maxTokens,
        system,
        messages,
        ...(temperature !== undefined && { temperature }),
      });

      const text = res.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");

      return {
        text,
        provider: "anthropic",
        model,
        usage: {
          inputTokens: res.usage.input_tokens,
          outputTokens: res.usage.output_tokens,
        },
        latencyMs: Math.round(performance.now() - start),
      };
    },
  };
}