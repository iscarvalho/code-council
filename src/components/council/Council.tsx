"use client";
import { Field } from "@base-ui/react/field";
import { CornerDownLeft, Square } from "lucide-react";
import { useState } from "react";
import { useAccessToken } from "@/hooks/useAccessToken";
import { useOrchestratorRun } from "@/hooks/useOrchestratorRun";
import { defaultsFor, type AgentRole } from "@/lib/agents/config";
import type { ProviderId } from "@/lib/llm/types";
import { Button, NumberInput, OptionSelect } from "./controls";
import { ResultView } from "./ResultView";
import { Timeline } from "./Timeline";

const ROLES: AgentRole[] = ["planner", "developer", "reviewer"];
const MIN_TASK_LENGTH = 10;

interface CouncilProps {
  /** Providers with a key and model configured on the server. */
  providers: ProviderId[];
  tokenRequired: boolean;
}

export function Council({ providers, tokenRequired }: CouncilProps) {
  const { state, start, cancel } = useOrchestratorRun();
  const [token, setToken] = useAccessToken();
  const [task, setTask] = useState("");
  const defaults = defaultsFor(providers);
  const [config, setConfig] = useState(defaults);
  const [minScore, setMinScore] = useState(8);
  const [maxIterations, setMaxIterations] = useState(3);
  const running = state.status === "running";
  const taskTooShort = task.trim().length < MIN_TASK_LENGTH;
  const tokenMissing = tokenRequired && !token.trim();

  function submit() {
    if (running || taskTooShort || tokenMissing || !config) return;
    start({ task, config, minScore, maxIterations }, tokenRequired ? token.trim() : undefined);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-13 shrink-0 items-center gap-4 border-b border-rule px-5 sm:px-8">
        <h1 className="font-semibold">code-council</h1>
        <p className="hidden text-muted sm:block">planner → developer ⇄ reviewer</p>
      </header>

      <div className="grid flex-1 lg:grid-cols-[23rem_minmax(0,1fr)] xl:grid-cols-[27.5rem_minmax(0,1fr)]">
        <aside className="border-b border-rule px-5 py-6 sm:px-8 lg:sticky lg:top-0 lg:h-[calc(100dvh-3.25rem)] lg:overflow-y-auto lg:border-b-0 lg:py-7">
          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Field.Root className="flex flex-col gap-2" disabled={running}>
              <Field.Label className="text-hunk-ink">@@ task @@</Field.Label>
              <Field.Control
                render={<textarea rows={5} />}
                value={task}
                onChange={(e) => setTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder="Describe the React component you need, e.g. a Counter with increment, decrement and reset; min value 0."
                className="w-full resize-y rounded-md border border-rule-strong bg-sheet px-3 py-2.5 leading-relaxed text-ink placeholder:text-muted transition-colors duration-150 hover:border-faint focus:border-hunk-ink focus:outline-none data-disabled:bg-well data-disabled:text-muted"
              />
              <Field.Description className="text-xs text-muted">
                {taskTooShort && task.length > 0
                  ? `${MIN_TASK_LENGTH - task.trim().length} more characters to run`
                  : "⌘/Ctrl + Enter to run"}
              </Field.Description>
            </Field.Root>

            <fieldset className="flex flex-col gap-2.5" disabled={running}>
              <legend className="mb-2.5 text-muted">providers per role</legend>
              {config ? (
                ROLES.map((role) => (
                  <OptionSelect
                    key={role}
                    label={role}
                    value={config[role]}
                    options={providers}
                    onChange={(id) => setConfig((c) => c && { ...c, [role]: id })}
                    disabled={running}
                  />
                ))
              ) : (
                <p className="rounded-md bg-rem px-3 py-2 text-rem-ink" role="alert">
                  No provider is configured. Set an API key and model for at least one provider in
                  .env.local (see .env.example).
                </p>
              )}
            </fieldset>

            <div className="flex flex-col gap-2.5">
              <NumberInput
                id="min-score"
                label="min score"
                value={minScore}
                onChange={setMinScore}
                min={0}
                max={10}
                step={0.5}
                disabled={running}
              />
              <NumberInput
                id="max-iterations"
                label="iterations"
                value={maxIterations}
                onChange={setMaxIterations}
                min={1}
                max={5}
                disabled={running}
              />
            </div>

            {tokenRequired && (
              <Field.Root className="flex flex-col gap-2" disabled={running}>
                <div className="grid grid-cols-[7.5rem_1fr] items-center gap-3">
                  <Field.Label className="text-muted">access token</Field.Label>
                  <Field.Control
                    type="password"
                    autoComplete="off"
                    spellCheck={false}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="required to run"
                    className="h-9 min-w-0 rounded-md border border-rule-strong bg-sheet px-3 text-ink placeholder:text-muted transition-colors duration-150 hover:border-faint focus:border-hunk-ink focus:outline-none data-disabled:bg-well data-disabled:text-muted"
                  />
                </div>
                <Field.Description className="text-xs text-muted">
                  Runs spend the owner&apos;s API credits. Saved in this browser only.
                </Field.Description>
              </Field.Root>
            )}

            <div className="flex gap-2 pt-1">
              <Button type="submit" disabled={running || taskTooShort || tokenMissing || !config} className="flex-1">
                {running ? "running…" : "run"}
                {!running && <CornerDownLeft size={14} strokeWidth={2} aria-hidden />}
              </Button>
              {running && (
                <Button type="button" variant="ghost" onClick={cancel}>
                  <Square size={12} strokeWidth={2} aria-hidden />
                  cancel
                </Button>
              )}
            </div>
          </form>
        </aside>

        <main className="min-w-0 border-rule px-5 lg:border-l py-6 sm:px-8 lg:py-7" aria-live="polite">
          <Timeline
            steps={state.steps}
            status={state.status}
            error={state.error}
            result={state.result}
          />
          {state.result && <ResultView result={state.result} />}
        </main>
      </div>
    </div>
  );
}
