import type { ProviderId } from "@/lib/llm";

export type AgentRole = "planner" | "developer" | "reviewer";

// Everything runs on DeepSeek until there is credit on every provider.
// Intended final setup: planner: "deepseek", developer: "openai", reviewer: "anthropic"
export const agentsConfig: Record<AgentRole, ProviderId> = {
  planner: "deepseek",
  developer: "deepseek",
  reviewer: "deepseek",
};