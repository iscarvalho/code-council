import { z } from "zod";
import { checkRunAccess } from "@/lib/access";
import { env } from "@/lib/env";
import { PROVIDER_IDS } from "@/lib/llm/types";
import { runOrchestrator } from "@/lib/orchestrator/run";
import type { OrchestratorEvent } from "@/lib/orchestrator/types";

// A run makes up to 11 sequential LLM calls (planner + 5 × developer/reviewer).
// Platforms that honor this (e.g. Vercel) otherwise cut the stream at their default.
export const maxDuration = 300;

const providerEnum = z.enum(PROVIDER_IDS);

const BodySchema = z.object({
  task: z.string().trim().min(10).max(4000),
  config: z
    .object({ planner: providerEnum, developer: providerEnum, reviewer: providerEnum })
    .partial()
    .optional(),
  maxIterations: z.number().int().min(1).max(5).optional(),
  minScore: z.number().min(0).max(10).optional(),
});

export async function POST(req: Request) {
  // Checked before reading the body: an unauthorized request costs nothing.
  const access = checkRunAccess(
    req.headers.get("authorization"),
    env.RUN_ACCESS_TOKEN,
    process.env.NODE_ENV === "production",
  );
  if (!access.ok) {
    return Response.json({ error: access.error }, { status: access.status });
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: z.prettifyError(parsed.error) }, { status: 400 });
  }

  const { task, ...options } = parsed.data;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: OrchestratorEvent) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          // Stream already closed (client disconnected).
        }
      };

      try {
        await runOrchestrator(task, { ...options, signal: req.signal, onEvent: send });
      } catch (e) {
        if (!req.signal.aborted) {
          send({ type: "run:error", message: e instanceof Error ? e.message : String(e) });
        }
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}