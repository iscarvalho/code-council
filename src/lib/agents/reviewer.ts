import "server-only";
import type { LLMProvider } from "@/lib/llm";
import { ReviewSchema, type Code, type Plan, type Review } from "./schemas";
import { generateStructured, withJsonInstructions } from "./structured";

const PROMPT = `You are a strict senior code reviewer specialized in React + TypeScript.
Check the code against the plan: correctness, hooks usage, unnecessary re-renders,
accessibility, typing and test coverage.
Judge within the task's scope: do not demand features the task or plan did not ask for.
If a previous review is provided, first verify whether each of its issues was fixed.
Only raise new issues if they are critical bugs introduced by the changes.
Only approve if there are no critical or major issues. Be specific and actionable.`;


interface ReviewerInput {
  task: string;
  plan: Plan;
  code: Code;
  previousReview?: Review;
  signal?: AbortSignal;
}

export function runReviewer(provider: LLMProvider, { task, plan, code, previousReview, signal }: ReviewerInput) {
  const parts = [
    `Task:\n${task}`,
    `Plan:\n${JSON.stringify(plan, null, 2)}`,
    `Code:\n${JSON.stringify(code, null, 2)}`,
  ];

  if (previousReview) {
    parts.push(`Previous review (verify these fixes):\n${JSON.stringify(previousReview, null, 2)}`);
  }

  return generateStructured(provider, ReviewSchema, {
    system: withJsonInstructions(PROMPT, ReviewSchema),
    messages: [{ role: "user", content: parts.join("\n\n") }],
    signal,
  });
}