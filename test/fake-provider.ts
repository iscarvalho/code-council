import type { GenerateParams, GenerateResult, LLMProvider } from "@/lib/llm/types";

type Reply = Partial<GenerateResult> & { text: string };

/** A provider that returns the given replies in order and records every request. */
export function fakeProvider(replies: (Reply | Error)[]) {
  const requests: GenerateParams[] = [];
  let i = 0;

  const provider: LLMProvider = {
    id: "deepseek",
    model: "deepseek-flash",
    async generate(params) {
      requests.push(params);
      const reply = replies[i++];
      if (!reply) throw new Error(`fakeProvider: no reply #${i}`);
      if (reply instanceof Error) throw reply;
      return {
        provider: "deepseek",
        model: "deepseek-flash",
        finishReason: "stop",
        usage: { inputTokens: 10, outputTokens: 5 },
        latencyMs: 1,
        ...reply,
      };
    },
  };

  return { provider, requests };
}
