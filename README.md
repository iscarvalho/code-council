# Code Council

Three LLM agents work together to build a React + TypeScript component from a plain-text description:

1. **Planner** writes a plan: files, component APIs, state and test cases.
2. **Developer** implements the plan, with Testing Library tests.
3. **Reviewer** checks the code against the plan and gives it a score from 0 to 10, with issues labeled `critical`, `major` or `minor`.

If the reviewer doesn't approve, the developer gets the review and tries again, until the code reaches the minimum score or the iteration limit. At the end, the app shows the best version: an approved version always beats an unapproved one, and between equals the higher score wins.

Each role can use a different provider (Anthropic, OpenAI or DeepSeek). The UI follows every step live, with tokens, estimated cost and latency.

![A run: the planner, developer and reviewer steps print into the timeline, the reviewer approves at 8.5/10, then the review and the generated files](docs/demo.gif)

<sub>A real run (DeepSeek planner, OpenAI `gpt-6-luna` developer, Anthropic `claude-sonnet-5-5` reviewer), replayed faster than real time. It took 26 s and cost about $0.02.</sub>

## Live demo

**https://code-council-fm97.vercel.app**

Every run spends real API credits, so the live app asks for an access token before running. To get one, [reach out to me on GitHub](https://github.com/iscarvalho). Without a token you can still see the interface, or [run it locally](#getting-started) with your own keys.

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
| `RUN_ACCESS_TOKEN` | Shared secret required to start a run (see [Access token](#access-token)) |

Configure only the providers you use: each needs its key and model. If an agent points at a provider that isn't configured, the run fails at the start with a message naming the missing variables.

### Access token

Every run spends the API credits of whoever deployed the app, so `/api/run` is protected by a shared secret:

- **Production:** set `RUN_ACCESS_TOKEN` to a long random value, e.g. `openssl rand -base64 32`. Without it, the deployment refuses every run with `503`; it never falls back to open access.
- **Development:** leave it empty to run without a token, or set it to test the protected flow.

When a token is set, the form asks for it and keeps it in the browser's `localStorage`. To give someone access without having them type it, share a link with the token in the fragment: `https://your-app.example/#token=<token>`. The fragment is never sent to the server, and the page removes it from the address bar after saving it.

## Configuration

- **Provider per role**: the defaults (planner: DeepSeek, developer: OpenAI, reviewer: Anthropic) live in [`src/lib/agents/config.ts`](src/lib/agents/config.ts) and can be changed in the UI for each run. The UI only offers providers whose key and model are set; a role whose default isn't configured falls back to one that is.
- **Models**: set per provider with the `*_MODEL` variables. The live app uses `deepseek-flash`, `gpt-6-luna` and `claude-sonnet-5-5`. Reasoning is turned off for DeepSeek and kept low for OpenAI, since reasoning tokens count against each step's output limit and bill as output.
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
├── hooks/                    # run state and the saved access token
└── lib/
    ├── agents/               # prompts, zod schemas and structured output with JSON retry
    ├── llm/                  # Anthropic and OpenAI-compatible providers
    ├── orchestrator/         # planner → developer ⇄ reviewer loop
    ├── access.ts             # access token check for /api/run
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

When `RUN_ACCESS_TOKEN` is set, send it as `Authorization: Bearer <token>`. A missing or wrong token returns `401`; a production server without a token configured returns `503`.

The response is an `application/x-ndjson` stream with one event per line: `run:start`, `step:start`, `step:done`, `step:error`, `run:done` and `run:error`. The types are in [`src/lib/orchestrator/types.ts`](src/lib/orchestrator/types.ts).

## Known limitations

- The generated code is never executed: neither a typecheck nor the tests run. The reviewer judges by reading alone.
- `/api/run` is protected by one shared token, with no per-user accounts or rate limiting. Anyone holding the token can start runs; rotate it by changing `RUN_ACCESS_TOKEN` and redeploying.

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
