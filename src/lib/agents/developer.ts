import "server-only";
import type { LLMProvider } from "@/lib/llm";
import { CodeSchema, type Code, type Plan, type Review } from "./schemas";
import { generateStructured, withJsonInstructions } from "./structured";

const PROMPT = `You are a senior React + TypeScript developer.
Implement exactly what the plan describes, including tests with Testing Library.
Write production-quality, accessible, strongly typed code.
If a previous attempt and a review are provided, fix every critical and major issue.`;

interface DeveloperInput {
  task: string;
  plan: Plan;
  previous?: { code: Code; review: Review };
  signal?: AbortSignal;
}

export function runDeveloper(provider: LLMProvider, { task, plan, previous, signal }: DeveloperInput) {
  const parts = [
    `Task:\n${task}`,
    `Plan:\n${JSON.stringify(plan, null, 2)}`,
  ];

  if (previous) {
    parts.push(
      `Previous attempt:\n${JSON.stringify(previous.code, null, 2)}`,
      `Review to address:\n${JSON.stringify(previous.review, null, 2)}`,
    );
  }

  return generateStructured(provider, CodeSchema, {
    system: withJsonInstructions(PROMPT, CodeSchema),
    messages: [{ role: "user", content: parts.join("\n\n") }],
    maxTokens: 8000,
    signal,
  });
}