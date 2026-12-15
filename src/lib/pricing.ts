import type { GenerateResult } from "@/lib/llm/types";

export interface ModelPrice {
  /** USD per 1M input tokens (no cache discount). */
  input: number;
  /** USD per 1M output tokens. */
  output: number;
}

/**
 * Standard prices by model id, from each provider's pricing page (checked 2026-12-15).
 * Cache discounts are ignored. A model missing here has an unknown cost and the UI
 * shows it as such instead of $0; add the model's id to price it.
 */
export const PRICING: Record<string, ModelPrice> = {
  // https://platform.claude.com/docs/en/about-claude/pricing
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
  // https://developers.openai.com/api/docs/pricing
  "gpt-6-luna": { input: 0.1, output: 0.5 },
  "gpt-4o-mini": { input: 0.15, output: 0.6 }, // deprecated, shuts down 2027-01-14
  // https://api-docs.deepseek.com/quick_start/pricing — peak-hour rates (off-peak is half).
  "deepseek-flash": { input: 0.3, output: 1.2 },
  "deepseek-v4-pro": { input: 1.32, output: 3.96 },
};

/** Cost of one call in USD, or `null` if its model has no known price. */
export function callCost(call: Pick<GenerateResult, "model" | "usage">): number | null {
  const p = PRICING[call.model];
  if (!p) return null;
  return (call.usage.inputTokens * p.input + call.usage.outputTokens * p.output) / 1_000_000;
}

/** Total cost in USD, or `null` if any call's model has no known price. */
export function totalCost(calls: Pick<GenerateResult, "model" | "usage">[]): number | null {
  let total = 0;
  for (const call of calls) {
    const cost = callCost(call);
    if (cost === null) return null;
    total += cost;
  }
  return total;
}

export function formatCost(cost: number | null): string {
  return cost === null ? "cost unknown" : `$${cost.toFixed(4)}`;
}
