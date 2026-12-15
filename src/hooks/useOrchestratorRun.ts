"use client";
import { useCallback, useEffect, useReducer, useRef } from "react";
import type { GenerateResult, ProviderId } from "@/lib/llm/types";
import type { AgentRole } from "@/lib/agents/config";
import type { OrchestratorEvent, RunResult } from "@/lib/orchestrator/types";
import { streamRun, type RunRequest } from "@/lib/orchestrator/client";

export interface StepState {
  key: string;
  role: AgentRole;
  iteration: number;
  provider: ProviderId;
  status: "running" | "done" | "error";
  summary?: string;
  /** Set on reviewer steps once they finish. */
  review?: { score: number; approved: boolean };
  calls: GenerateResult[];
  error?: string;
}

export interface RunState {
  status: "idle" | "running" | "done" | "error" | "cancelled";
  steps: StepState[];
  result?: RunResult;
  error?: string;
}

type Action =
  | OrchestratorEvent
  | { type: "reset" }
  | { type: "client:error"; message: string }
  | { type: "client:cancel" }
  | { type: "stream:end" };

type StepDone = Extract<OrchestratorEvent, { type: "step:done" }>;

function summarize(event: StepDone): string {
  switch (event.role) {
    case "planner":
      return `${event.output.files.length} files planned`;
    case "developer":
      return `${event.output.files.length} files generated`;
    case "reviewer":
      return event.output.approved ? "approved" : "changes requested";
  }
}

const initialState: RunState = { status: "idle", steps: [] };

function reducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case "reset":
      return { status: "running", steps: [] };

    case "step:start":
      return {
        ...state,
        steps: [
          ...state.steps,
          {
            key: `${action.role}-${action.iteration}`,
            role: action.role,
            iteration: action.iteration,
            provider: action.provider,
            status: "running",
            calls: [],
          },
        ],
      };

    case "step:done":
      return {
        ...state,
        steps: state.steps.map((s) =>
          s.key === `${action.role}-${action.iteration}`
            ? {
                ...s,
                status: "done",
                calls: action.calls,
                summary: summarize(action),
                review:
                  action.role === "reviewer"
                    ? { score: action.output.score, approved: action.output.approved }
                    : undefined,
              }
            : s,
        ),
      };

    case "step:error":
      return {
        ...state,
        steps: state.steps.map((s) =>
          s.key === `${action.role}-${action.iteration}`
            ? { ...s, status: "error", error: action.message, calls: action.calls }
            : s,
        ),
      };

    case "run:done":
      return { ...state, status: "done", result: action.result };

    case "run:error":
    case "client:error":
      return { ...state, status: "error", error: action.message };

    case "client:cancel":
      return { ...state, status: "cancelled" };

    case "stream:end":
      return state.status === "running"
        ? { ...state, status: "error", error: "Connection closed before the run finished" }
        : state;

    default:
      return state;
  }
}

export function useOrchestratorRun() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async (body: RunRequest, token?: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: "reset" });
    try {
      await streamRun(body, dispatch, { signal: controller.signal, token });
      dispatch({ type: "stream:end" });
    } catch (e) {
      if (!controller.signal.aborted) {
        dispatch({ type: "client:error", message: e instanceof Error ? e.message : String(e) });
      }
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "client:cancel" });
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  return { state, start, cancel };
}