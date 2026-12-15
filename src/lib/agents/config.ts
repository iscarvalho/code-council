import type { ProviderId } from "@/lib/llm";

export type AgentRole = "planner" | "developer" | "reviewer";

// Default provider per role; the UI can change it for each run. A different
// provider reviews the developer's code, so no model grades its own work.
export const agentsConfig: Record<AgentRole, ProviderId> = {
  planner: "deepseek",
  developer: "openai",
  reviewer: "anthropic",
};
