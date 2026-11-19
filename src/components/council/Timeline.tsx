import type { StepState } from "@/hooks/useOrchestratorRun";
import { callCost } from "@/lib/pricing";

const LABELS = { planner: "Planner", developer: "Developer", reviewer: "Reviewer" } as const;
const ICONS = { running: "⏳", done: "✅", error: "❌" } as const;

export function Timeline({ steps }: { steps: StepState[] }) {
  if (!steps.length) return null;

  return (
    <ol className="space-y-2">
      {steps.map((step) => {
        const tokens = step.calls.reduce((n, c) => n + c.usage.inputTokens + c.usage.outputTokens, 0);
        const cost = step.calls.reduce((n, c) => n + callCost(c), 0);
        const latency = step.calls.reduce((n, c) => n + c.latencyMs, 0);

        return (
          <li key={step.key} className="flex flex-wrap items-center gap-3 rounded border p-3 text-sm">
            <span>{ICONS[step.status]}</span>
            <strong>
              {LABELS[step.role]} #{step.iteration}
            </strong>
            <span className="text-gray-500">{step.provider}</span>
            {step.summary && <span>{step.summary}</span>}
            {step.calls.length > 1 && (
              <span className="rounded bg-yellow-100 px-2 text-yellow-800">JSON retry</span>
            )}
            {step.error && <span className="text-red-600">{step.error}</span>}
            {step.status === "done" && (
              <span className="ml-auto text-gray-500">
                {tokens.toLocaleString()} tokens · ${cost.toFixed(4)} · {(latency / 1000).toFixed(1)}s
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}