"use client";
import { useState } from "react";
import { PROVIDER_IDS, type ProviderId } from "@/lib/llm/types";
import { agentsConfig, type AgentRole } from "@/lib/agents/config";
import { useOrchestratorRun } from "@/hooks/useOrchestratorRun";
import { Timeline } from "./Timeline";
import { ResultView } from "./ResultView";

const ROLES: AgentRole[] = ["planner", "developer", "reviewer"];

export function Council() {
  const { state, start, cancel } = useOrchestratorRun();
  const [task, setTask] = useState("");
  const [config, setConfig] = useState<Record<AgentRole, ProviderId>>(agentsConfig);
  const [minScore, setMinScore] = useState(8);
  const [maxIterations, setMaxIterations] = useState(3);
  const running = state.status === "running";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    start({ task, config, minScore, maxIterations });
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">Code Council</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          rows={4}
          placeholder="Describe the React component you need…"
          className="w-full rounded border p-3"
        />

        <div className="flex flex-wrap items-end gap-4 text-sm">
          {ROLES.map((role) => (
            <label key={role} className="flex flex-col gap-1 capitalize">
              {role}
              <select
                value={config[role]}
                onChange={(e) => setConfig((c) => ({ ...c, [role]: e.target.value as ProviderId }))}
                className="rounded border p-1"
              >
                {PROVIDER_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>
          ))}

          <label className="flex flex-col gap-1">
            Min score
            <input
              type="number" min={0} max={10} step={0.5}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-20 rounded border p-1"
            />
          </label>

          <label className="flex flex-col gap-1">
            Max iterations
            <input
              type="number" min={1} max={5}
              value={maxIterations}
              onChange={(e) => setMaxIterations(Number(e.target.value))}
              className="w-20 rounded border p-1"
            />
          </label>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={running || task.trim().length < 10}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
          >
            {running ? "Running…" : "Run"}
          </button>
          {running && (
            <button type="button" onClick={cancel} className="rounded border px-4 py-2">
              Cancel
            </button>
          )}
        </div>
      </form>

      {state.error && <p className="text-red-600">{state.error}</p>}
      {state.status === "cancelled" && <p className="text-gray-500">Run cancelled.</p>}

      <Timeline steps={state.steps} />
      {state.result && <ResultView result={state.result} />}
    </main>
  );
}