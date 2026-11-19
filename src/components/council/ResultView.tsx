import type { RunResult } from "@/lib/orchestrator/types";
import { callCost } from "@/lib/pricing";

export function ResultView({ result }: { result: RunResult }) {
  const cost = result.calls.reduce((n, c) => n + callCost(c), 0);
  const tokens = result.totals.inputTokens + result.totals.outputTokens;
  const approved = result.status === "approved";

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center gap-4 text-sm">
        <span className={`rounded px-2 py-1 font-medium ${approved ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}`}>
          {approved ? "Approved" : "Max iterations reached"}
        </span>
        <span>Score {result.review.score}/10</span>
        <span>{result.iterations} iteration(s)</span>
        <span>
          {tokens.toLocaleString()} tokens · ${cost.toFixed(4)}
        </span>
      </header>

      <div className="space-y-2">
        <h2 className="font-semibold">Review</h2>
        <p className="text-sm">{result.review.summary}</p>
        <ul className="space-y-1 text-sm">
          {result.review.issues.map((issue, i) => (
            <li key={i}>
              <b>[{issue.severity}]</b> {issue.file}: {issue.description} <em>→ {issue.suggestion}</em>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold">Files</h2>
        {result.code.files.map((file) => (
          <details key={file.path} open className="rounded border">
            <summary className="cursor-pointer p-2 font-mono text-sm">{file.path}</summary>
            <pre className="overflow-x-auto bg-gray-950 p-4 text-sm text-gray-100">
              <code>{file.content}</code>
            </pre>
          </details>
        ))}
      </div>
    </section>
  );
}