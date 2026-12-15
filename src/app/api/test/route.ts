import { NextResponse } from "next/server";
import { runOrchestrator } from "@/lib/orchestrator/run";

// Rota de smoke test: roda o fluxo completo e gasta créditos de API.
// Só existe em desenvolvimento, para não ficar aberta em produção.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }

  const task = "Create a Counter component with increment, decrement and reset buttons. Min value is 0.";

  try {
    const result = await runOrchestrator(task, {
      minScore: 9,
      onEvent: (e) => {
        const info = "role" in e ? `${e.role} #${e.iteration}` : "";
        console.log(`[${e.type}] ${info}`);
      },
    });

    return NextResponse.json({
      status: result.status,
      iterations: result.iterations,
      score: result.review.score,
      totals: result.totals,
      calls: result.calls.map((c) => ({ role: c.role, iteration: c.iteration, provider: c.provider })),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}