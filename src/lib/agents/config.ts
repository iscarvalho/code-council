import type { ProviderId } from "@/lib/llm";

export type AgentRole = "planner" | "developer" | "reviewer";

// Enquanto não houver crédito em todas, tudo roda no DeepSeek.
// Configuração final: planner: "deepseek", developer: "openai", reviewer: "anthropic"
export const agentsConfig: Record<AgentRole, ProviderId> = {
  planner: "deepseek",
  developer: "deepseek",
  reviewer: "deepseek",
};