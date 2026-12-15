# Code Council

Three LLM agents work together to build a React + TypeScript component from a plain-text description:

1. **Planner** writes a plan: files, component APIs, state and test cases.
2. **Developer** implements the plan, with Testing Library tests.
3. **Reviewer** checks the code against the plan and gives it a score from 0 to 10, with issues labeled `critical`, `major` or `minor`.

If the reviewer doesn't approve, the developer gets the review and tries again, until the code reaches the minimum score or the iteration limit. At the end, the app shows the best version: an approved version always beats an unapproved one, and between equals the higher score wins.

Each role can use a different provider (Anthropic, OpenAI or DeepSeek). The UI follows every step live, with tokens, estimated cost and latency.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env.local   # fill in the keys and models
npm run dev
```

Open http://localhost:3000, describe the component and click **Run**.

### Environment variables

| Variable | Description |
| --- | --- |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | Anthropic API key and model id |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | OpenAI API key and model id |
| `DEEPSEEK_API_KEY` / `DEEPSEEK_MODEL` | DeepSeek API key and model id |

Configure only the providers you use: each needs its key and model. If an agent points at a provider that isn't configured, the run fails at the start with a message naming the missing variables.

## Configuration

- **Provider per role**: the default lives in [`src/lib/agents/config.ts`](src/lib/agents/config.ts) and can be changed in the UI for each run.
- **Minimum score and iterations**: adjustable in the UI (up to 5 iterations).
- **Pricing**: [`src/lib/pricing.ts`](src/lib/pricing.ts) holds prices in USD per million tokens, keyed by model id. A model that isn't listed shows "cost unknown" instead of a made-up $0; add its id and prices to fix that.

## Project structure

```
src/
├── app/
│   ├── page.tsx              # UI
│   └── api/
│       ├── run/route.ts      # POST: runs the flow and streams events as NDJSON
│       └── test/route.ts     # GET: smoke test, development only
├── components/council/       # form, timeline and result
├── hooks/useOrchestratorRun.ts
└── lib/
    ├── agents/               # prompts, zod schemas and structured output with JSON retry
    ├── llm/                  # Anthropic and OpenAI-compatible providers
    ├── orchestrator/         # planner → developer ⇄ reviewer loop
    └── pricing.ts
test/                         # test helpers (fake provider, server-only stub)
```

Tests live next to the code as `*.test.ts` and use [Vitest](https://vitest.dev) with fake providers, so they never call a real API.

## API

`POST /api/run`

```json
{
  "task": "Create a Counter component with increment, decrement and reset buttons.",
  "config": { "planner": "deepseek", "developer": "openai", "reviewer": "anthropic" },
  "maxIterations": 3,
  "minScore": 8
}
```

The response is an `application/x-ndjson` stream with one event per line: `run:start`, `step:start`, `step:done`, `step:error`, `run:done` and `run:error`. The types are in [`src/lib/orchestrator/types.ts`](src/lib/orchestrator/types.ts).

## Known limitations

- The generated code is never executed: neither a typecheck nor the tests run. The reviewer judges by reading alone.
- `/api/run` has no authentication or rate limiting. Don't deploy the app with real keys without protecting that route.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | development server |
| `npm run build` | production build |
| `npm run start` | serves the build |
| `npm run lint` | ESLint |
| `npm run typecheck` | generates Next.js route types, then runs `tsc` |
| `npm test` | runs the test suite once (`npm run test:watch` to keep it running) |

CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on every pull request and on pushes to `main`.
