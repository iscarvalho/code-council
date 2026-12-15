import "server-only";
import { getProvider, type GenerateResult, type LLMProvider, type ProviderId } from "@/lib/llm";
import { agentsConfig, type AgentRole } from "@/lib/agents/config";
import { runPlanner } from "@/lib/agents/planner";
import { runDeveloper } from "@/lib/agents/developer";
import { runReviewer } from "@/lib/agents/reviewer";
import { callsFromError } from "@/lib/agents/structured";
import type { Review } from "@/lib/agents/schemas";
import type { CallRecord, OrchestratorEvent, OutputByRole, RunResult } from "./types";

export interface RunOptions {
  config?: Partial<Record<AgentRole, ProviderId>>;
  maxIterations?: number;
  minScore?: number;
  signal?: AbortSignal;
  onEvent?: (event: OrchestratorEvent) => void;
}

type AgentResult<T> = Promise<{ data: T; calls: GenerateResult[] }>;

export async function runOrchestrator(task: string, options: RunOptions = {}): Promise<RunResult> {
  const config = { ...agentsConfig, ...options.config };
  const maxIterations = options.maxIterations ?? 3;
  const minScore = options.minScore ?? 7;
  const emit = options.onEvent ?? (() => {});
  const signal = options.signal;
  const calls: CallRecord[] = [];

  // Resolve every provider up front: an unconfigured one fails here with a clear
  // message, before any tokens are spent on earlier steps.
  for (const id of new Set(Object.values(config))) getProvider(id);

  async function step<R extends AgentRole>(
    role: R,
    iteration: number,
    fn: (provider: LLMProvider) => AgentResult<OutputByRole[R]>,
  ): Promise<OutputByRole[R]> {
    signal?.throwIfAborted();
    const provider = getProvider(config[role]);
    emit({ type: "step:start", role, iteration, provider: provider.id });

    try {
      const { data, calls: stepCalls } = await fn(provider);
      calls.push(...stepCalls.map((c) => ({ ...c, role, iteration })));
      // TS can't correlate the generic R with the union, so the cast is needed.
      emit({ type: "step:done", role, iteration, output: data, calls: stepCalls } as OrchestratorEvent);
      return data;
    } catch (e) {
      // Calls made before the failure were still billed: record them too.
      const stepCalls = callsFromError(e);
      calls.push(...stepCalls.map((c) => ({ ...c, role, iteration })));
      const message = e instanceof Error ? e.message : String(e);
      emit({ type: "step:error", role, iteration, message, calls: stepCalls });
      throw e;
    }
  }

  const isApproved = (review: Review) => review.approved && review.score >= minScore;

  // An approved version always beats an unapproved one; between equals, the higher score wins.
  const isBetter = (a: Review, b: Review) =>
    isApproved(a) !== isApproved(b) ? isApproved(a) : a.score > b.score;

  emit({ type: "run:start", task, config });

  const plan = await step("planner", 1, (p) => runPlanner(p, { task, signal }));

  let iteration = 1;
  let code = await step("developer", iteration, (p) => runDeveloper(p, { task, plan, signal }));
  let review = await step("reviewer", iteration, (p) => runReviewer(p, { task, plan, code, signal }));
  let best = { code, review, iteration };

  while (!isApproved(review) && iteration < maxIterations) {
    iteration++;
    const previous = { code, review };
    code = await step("developer", iteration, (p) => runDeveloper(p, { task, plan, previous, signal }));
    review = await step("reviewer", iteration, (p) =>
      runReviewer(p, { task, plan, code, previousReview: previous.review, signal }),
    );
    if (isBetter(review, best.review)) best = { code, review, iteration };
  }

  const totals = calls.reduce(
    (acc, c) => ({
      inputTokens: acc.inputTokens + c.usage.inputTokens,
      outputTokens: acc.outputTokens + c.usage.outputTokens,
      latencyMs: acc.latencyMs + c.latencyMs,
    }),
    { inputTokens: 0, outputTokens: 0, latencyMs: 0 },
  );

  const result: RunResult = {
    status: isApproved(best.review) ? "approved" : "max_iterations",
    iterations: iteration,
    bestIteration: best.iteration,
    plan,
    code: best.code,
    review: best.review,
    calls,
    totals,
  };

  emit({ type: "run:done", result });
  return result;
}