import "server-only";
import type { LLMProvider } from "@/lib/llm";
import { PlanSchema } from "./schemas";
import { generateStructured, withJsonInstructions } from "./structured";

const PROMPT = `You are a senior frontend architect.
Given a task, produce a concise implementation plan for React + TypeScript.
Do not write code. Focus on file structure, component APIs and test cases.`;

export function runPlanner(provider: LLMProvider, task: string) {
  return generateStructured(provider, PlanSchema, {
    system: withJsonInstructions(PROMPT, PlanSchema),
    messages: [{ role: "user", content: `Task:\n${task}` }],
  });
}