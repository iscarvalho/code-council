import type { ProviderId } from "@/lib/llm";

export type AgentRole = "planner" | "developer" | "reviewer";

// Default provider per role; the UI can change it for each run. A different
// provider reviews the developer's code, so no model grades its own work.
export const agentsConfig: Record<AgentRole, ProviderId> = {
  planner: "deepseek",
  developer: "openai",
  reviewer: "anthropic",
};

/**
 * Default provider per role limited to the providers that are configured: a role
 * whose default is missing falls back to the first available one. Returns `null`
 * when no provider is configured.
 */
export function defaultsFor(available: readonly ProviderId[]): Record<AgentRole, ProviderId> | null {
  const fallback = available[0];
  if (!fallback) return null;
  const pick = (id: ProviderId) => (available.includes(id) ? id : fallback);
  return {
    planner: pick(agentsConfig.planner),
    developer: pick(agentsConfig.developer),
    reviewer: pick(agentsConfig.reviewer),
  };
}
