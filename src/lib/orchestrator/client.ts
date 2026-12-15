import type { ProviderId } from "@/lib/llm/types";
import type { AgentRole } from "@/lib/agents/config";
import type { OrchestratorEvent } from "./types";

export interface RunRequest {
  task: string;
  config?: Partial<Record<AgentRole, ProviderId>>;
  maxIterations?: number;
  minScore?: number;
}

export async function streamRun(
  body: RunRequest,
  onEvent: (event: OrchestratorEvent) => void,
  { signal, token }: { signal?: AbortSignal; token?: string } = {},
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch("/api/run", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error ?? `HTTP ${res.status}`);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line.trim()) onEvent(JSON.parse(line));
    }
  }

  if (buffer.trim()) onEvent(JSON.parse(buffer));
}