import type { GenerateResult, ProviderId } from "@/lib/llm/types";

// US$ por 1 milhão de tokens. Confira os valores atuais na página de preços
// de cada provider, de acordo com o modelo configurado no .env.local
export const PRICING: Record<ProviderId, { input: number; output: number }> = {
  anthropic: { input: 0, output: 0 },
  openai: { input: 0, output: 0 },
  deepseek: { input: 0, output: 0 },
};

export function callCost(call: GenerateResult): number {
  const p = PRICING[call.provider];
  return (call.usage.inputTokens * p.input + call.usage.outputTokens * p.output) / 1_000_000;
}