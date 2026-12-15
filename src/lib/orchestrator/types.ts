import type { GenerateResult, ProviderId } from "@/lib/llm/types";
import type { AgentRole } from "@/lib/agents/config";
import type { Code, Plan, Review } from "@/lib/agents/schemas";

export type OutputByRole = {
  planner: Plan;
  developer: Code;
  reviewer: Review;
};

export interface CallRecord extends GenerateResult {
  role: AgentRole;
  iteration: number;
}

type StepDoneEvent = {
  [R in AgentRole]: {
    type: "step:done";
    role: R;
    iteration: number;
    output: OutputByRole[R];
    calls: GenerateResult[];
  };
}[AgentRole];

export type OrchestratorEvent =
  | { type: "run:start"; task: string; config: Record<AgentRole, ProviderId> }
  | { type: "step:start"; role: AgentRole; iteration: number; provider: ProviderId }
  | StepDoneEvent
  | {
      type: "step:error";
      role: AgentRole;
      iteration: number;
      message: string;
      /** Calls made (and billed) before the step failed. */
      calls: GenerateResult[];
    }
  | { type: "run:done"; result: RunResult }
  | { type: "run:error"; message: string };

export interface RunResult {
  status: "approved" | "max_iterations";
  iterations: number;
  plan: Plan;
  code: Code;
  review: Review;
  calls: CallRecord[];
  totals: { inputTokens: number; outputTokens: number; latencyMs: number };
  bestIteration: number;
}