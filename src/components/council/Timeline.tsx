import type { RunState, StepState } from "@/hooks/useOrchestratorRun";
import type { RunResult } from "@/lib/orchestrator/types";
import { formatCost, totalCost } from "@/lib/pricing";
import type { GenerateResult } from "@/lib/llm/types";

interface TimelineProps {
  steps: StepState[];
  status: RunState["status"];
  error?: string;
  result?: RunResult;
}

export function Timeline({ steps, status, error, result }: TimelineProps) {
  if (status === "idle") return <EmptyRun />;

  const iterations = groupByIteration(numberLines(steps));
  const stepErrored = steps.some((s) => s.status === "error");

  return (
    <section aria-label="Run timeline" className="@container">
      {iterations.map(([iteration, group]) => (
        <div key={iteration} className="not-first:mt-4">
          <Hunk>@@ iteration {iteration} @@</Hunk>
          <ol>
            {group.map(({ step, n, delta }) => (
              <StepLine key={step.key} n={n} step={step} delta={delta} />
            ))}
          </ol>
        </div>
      ))}

      {error && !stepErrored && (
        <p className="mt-3 rounded-md bg-rem px-3 py-2 text-rem-ink" role="alert">
          ! {error}
        </p>
      )}

      <Totals steps={steps} status={status} result={result} />
    </section>
  );
}

function EmptyRun() {
  const lines = [
    ["planner", "writes a plan: files, component API, state, test cases"],
    ["developer", "implements the plan in React + TypeScript, with tests"],
    ["reviewer", "scores the code 0–10 and lists issues by severity"],
  ];
  return (
    <section aria-label="How a run works" className="@container">
      <Hunk>@@ no run yet @@</Hunk>
      <ol>
        {lines.map(([role, text], i) => (
          <li key={role} className="grid grid-cols-[2rem_1rem_minmax(0,1fr)] py-1.5 @xl:grid-cols-[2.5rem_1rem_6.5rem_minmax(0,1fr)]">
            <span className="pr-3 text-right text-muted">{i + 1}</span>
            <span className="text-faint">·</span>
            <span className="col-start-3 @xl:col-start-auto">{role}</span>
            <span className="col-start-3 text-muted @xl:col-start-auto">{text}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 max-w-[62ch] text-muted">
        If the review lands below the minimum score, the developer gets the review and tries again, up to the
        iteration limit. Pick a different provider per role to compare their scores, tokens, cost and latency
        side by side.
      </p>
    </section>
  );
}

function Hunk({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-1 rounded-sm bg-hunk px-3 py-1 text-hunk-ink">{children}</h2>;
}

function StepLine({ n, step, delta }: { n: number; step: StepState; delta?: number }) {
  const { review } = step;
  const tone =
    step.status === "error"
      ? "bg-rem"
      : review
        ? review.approved
          ? "bg-add"
          : "bg-rem"
        : "";
  const sign =
    step.status === "running" ? "›" : step.status === "error" ? "!" : review ? (review.approved ? "+" : "−") : "·";
  const signColor =
    step.status === "error" || (review && !review.approved)
      ? "text-rem-ink"
      : review?.approved
        ? "text-add-ink"
        : "text-faint";
  // State is carried by the gutter rule's form, not by colour alone.
  const gutter =
    step.status === "running"
      ? "border-dashed border-r-2 border-hunk-ink animate-pulse-dash"
      : step.status === "error"
        ? "border-double border-r-[3px] border-rem-ink"
        : "border-solid border-r-2 border-rule-strong";

  return (
    <li
      className={`grid animate-print grid-cols-[2rem_1rem_minmax(0,1fr)] items-baseline gap-y-0.5 py-1.5 @xl:grid-cols-[2.5rem_1rem_minmax(0,1fr)_auto] @3xl:grid-cols-[2.5rem_1rem_6.5rem_6.5rem_minmax(0,1fr)_auto] ${tone}`}
    >
      {/* Full-height gutter cell: one row on wide lines, two or three when the line wraps. */}
      <span
        className={`col-[1] row-[1/4] mr-2 self-stretch pr-2 text-right text-muted @xl:row-[1/3] @3xl:row-[1/2] ${gutter}`}
      >
        {n}
      </span>
      <span className={`col-start-2 row-start-1 ${signColor} font-semibold`} aria-hidden>
        {sign}
      </span>

      <span className={`col-start-3 row-start-1 ${step.status === "error" ? "line-through" : ""}`}>
        {step.role}
        <span className="text-muted @3xl:hidden"> · {step.provider}</span>
      </span>
      <span className="col-start-4 row-start-1 hidden text-muted @3xl:block">{step.provider}</span>

      <span className="col-[3] row-[2] min-w-0 @xl:col-[3/5] @3xl:col-[5] @3xl:row-[1]">
        {step.status === "running" && <span className="text-muted">running…</span>}
        {review && <ScoreRamp score={review.score} approved={review.approved} />}
        {step.summary && <span className={review ? "ml-2" : ""}>{step.summary}</span>}
        {delta !== undefined && delta !== 0 && (
          <span className={delta > 0 ? "ml-2 text-add-ink" : "ml-2 text-rem-ink"}>
            ({delta > 0 ? "+" : ""}
            {delta})
          </span>
        )}
        {step.calls.length > 1 && (
          <span className="ml-2 rounded-sm bg-warn px-1.5 text-xs text-warn-ink">json retry</span>
        )}
        {step.error && <span className="block break-words text-rem-ink">{step.error}</span>}
      </span>

      <span className="col-start-3 row-start-3 pr-3 text-xs text-muted @xl:col-start-4 @xl:row-start-1 @xl:pl-4 @xl:text-right @3xl:col-start-6 @3xl:text-sm">
        {step.calls.length > 0 ? <Metrics calls={step.calls} /> : <span className="text-faint">—</span>}
      </span>
    </li>
  );
}

function ScoreRamp({ score, approved }: { score: number; approved: boolean }) {
  const filled = Math.round(score);
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className="inline-flex gap-0.5 self-center" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`h-3 w-1.5 rounded-[1px] ${i < filled ? (approved ? "bg-add-ink" : "bg-rem-ink") : "bg-rule"}`}
          />
        ))}
      </span>
      <span className="font-semibold">{score}/10</span>
    </span>
  );
}

function Metrics({ calls }: { calls: GenerateResult[] }) {
  const tokens = calls.reduce((n, c) => n + c.usage.inputTokens + c.usage.outputTokens, 0);
  const latency = calls.reduce((n, c) => n + c.latencyMs, 0);
  return (
    <span className="whitespace-nowrap">
      {tokens.toLocaleString("en-US")} tok · {formatCost(totalCost(calls))} · {(latency / 1000).toFixed(1)}s
    </span>
  );
}

function Totals({ steps, status, result }: { steps: StepState[]; status: RunState["status"]; result?: RunResult }) {
  const calls = steps.flatMap((s) => s.calls);
  const label =
    status === "running"
      ? `running · iteration ${steps.at(-1)?.iteration ?? 1}`
      : status === "cancelled"
        ? "cancelled"
        : status === "error"
          ? "failed"
          : result
            ? `${result.status === "approved" ? "approved" : "max iterations reached"} · best iteration ${result.bestIteration}`
            : "";

  return (
    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-rule-strong px-3 pt-3 font-semibold">
      <span
        className={
          result?.status === "approved"
            ? "text-add-ink"
            : status === "error" || result?.status === "max_iterations"
              ? "text-rem-ink"
              : ""
        }
      >
        {label}
      </span>
      {calls.length > 0 && <Metrics calls={calls} />}
    </div>
  );
}

interface Line {
  step: StepState;
  /** Gutter line number across the whole run. */
  n: number;
  /** Score change against the previous review, on reviewer lines. */
  delta?: number;
}

function numberLines(steps: StepState[]): Line[] {
  let previousScore: number | undefined;
  return steps.map((step, i) => {
    const delta =
      step.review && previousScore !== undefined ? step.review.score - previousScore : undefined;
    if (step.review) previousScore = step.review.score;
    return { step, n: i + 1, delta };
  });
}

function groupByIteration(lines: Line[]): [number, Line[]][] {
  const groups = new Map<number, Line[]>();
  for (const line of lines) {
    groups.set(line.step.iteration, [...(groups.get(line.step.iteration) ?? []), line]);
  }
  return [...groups.entries()];
}
