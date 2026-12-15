import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Code, Plan, Review } from "@/lib/agents/schemas";
import type { GenerateResult, LLMProvider, ProviderId } from "@/lib/llm/types";
import type { OrchestratorEvent } from "./types";

vi.mock("@/lib/llm", async () => ({
  ...(await vi.importActual<object>("@/lib/llm/types")),
  getProvider: vi.fn(),
}));
vi.mock("@/lib/agents/planner", () => ({ runPlanner: vi.fn() }));
vi.mock("@/lib/agents/developer", () => ({ runDeveloper: vi.fn() }));
vi.mock("@/lib/agents/reviewer", () => ({ runReviewer: vi.fn() }));

const { getProvider } = await import("@/lib/llm");
const { runPlanner } = await import("@/lib/agents/planner");
const { runDeveloper } = await import("@/lib/agents/developer");
const { runReviewer } = await import("@/lib/agents/reviewer");
const { StructuredOutputError } = await import("@/lib/agents/structured");
const { runOrchestrator } = await import("./run");

const call: GenerateResult = {
  text: "{}",
  provider: "deepseek",
  model: "deepseek-flash",
  finishReason: "stop",
  usage: { inputTokens: 100, outputTokens: 50 },
  latencyMs: 10,
};

const plan: Plan = { summary: "plan", files: [], components: [], testCases: [] };
const code = (n: number): Code => ({ files: [], notes: `attempt ${n}` });
const review = (score: number, approved: boolean): Review => ({
  approved,
  score,
  issues: [],
  summary: `score ${score}`,
});

function provider(id: ProviderId): LLMProvider {
  return { id, model: "test-model", generate: vi.fn() };
}

/** Each developer call returns the next attempt; each reviewer call returns the next review. */
function script(reviews: Review[]) {
  let attempt = 0;
  vi.mocked(runPlanner).mockResolvedValue({ data: plan, calls: [call] });
  vi.mocked(runDeveloper).mockImplementation(async () => ({ data: code(++attempt), calls: [call] }));
  let r = 0;
  vi.mocked(runReviewer).mockImplementation(async () => ({ data: reviews[r++], calls: [call] }));
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getProvider).mockImplementation(provider);
});

describe("runOrchestrator", () => {
  it("stops as soon as the first review is approved", async () => {
    script([review(9, true)]);

    const result = await runOrchestrator("Build a counter", { minScore: 8 });

    expect(result.status).toBe("approved");
    expect(result.iterations).toBe(1);
    expect(runDeveloper).toHaveBeenCalledTimes(1);
    expect(result.calls).toHaveLength(3);
    expect(result.totals).toEqual({ inputTokens: 300, outputTokens: 150, latencyMs: 30 });
  });

  it("prefers a later approved version over an earlier higher-scored unapproved one", async () => {
    script([review(9, false), review(8, true)]);

    const result = await runOrchestrator("Build a counter", { minScore: 8, maxIterations: 3 });

    expect(result.status).toBe("approved");
    expect(result.iterations).toBe(2);
    expect(result.bestIteration).toBe(2);
    expect(result.code.notes).toBe("attempt 2");
  });

  it("keeps the highest score when nothing gets approved", async () => {
    script([review(5, false), review(7, false), review(6, false)]);

    const result = await runOrchestrator("Build a counter", { minScore: 8, maxIterations: 3 });

    expect(result.status).toBe("max_iterations");
    expect(result.iterations).toBe(3);
    expect(result.bestIteration).toBe(2);
    expect(result.review.score).toBe(7);
  });

  it("does not count an approved review below minScore as approved", async () => {
    script([review(6, true)]);

    const result = await runOrchestrator("Build a counter", { minScore: 8, maxIterations: 1 });

    expect(result.status).toBe("max_iterations");
  });

  it("reports the calls of a failed step in its error event", async () => {
    vi.mocked(runPlanner).mockRejectedValue(
      new StructuredOutputError("bad JSON", "raw", [call, call]),
    );
    const events: OrchestratorEvent[] = [];

    await expect(
      runOrchestrator("Build a counter", { onEvent: (e) => events.push(e) }),
    ).rejects.toThrow("bad JSON");

    const failed = events.find((e) => e.type === "step:error");
    expect(failed).toMatchObject({ role: "planner", iteration: 1, message: "bad JSON" });
    expect(failed && "calls" in failed && failed.calls).toHaveLength(2);
  });

  it("fails before any call when a configured provider is unavailable", async () => {
    vi.mocked(getProvider).mockImplementation((id) => {
      if (id === "openai") throw new Error("openai is not configured");
      return provider(id);
    });

    await expect(
      runOrchestrator("Build a counter", { config: { developer: "openai" } }),
    ).rejects.toThrow("openai is not configured");
    expect(runPlanner).not.toHaveBeenCalled();
  });

  it("stops before the next step once the signal is aborted", async () => {
    const controller = new AbortController();
    vi.mocked(runPlanner).mockImplementation(async () => {
      controller.abort();
      return { data: plan, calls: [call] };
    });

    await expect(
      runOrchestrator("Build a counter", { signal: controller.signal }),
    ).rejects.toThrow();
    expect(runDeveloper).not.toHaveBeenCalled();
  });
});
