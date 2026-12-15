# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Developers and recruiters opening a public portfolio project. They arrive curious about multi-agent LLM orchestration, run a task or two, and judge both the idea and the craft of the person who built it.

## Product Purpose
Code Council turns a plain-text description into a React + TypeScript component through three LLM agents: a planner writes a plan, a developer implements it with tests, and a reviewer scores it from 0 to 10 and sends it back until it reaches a minimum score or an iteration limit. Success is a visitor understanding, from one run, how each provider performed in its role.

## Positioning
Each role can run on a different provider (Anthropic, OpenAI or DeepSeek) in the same run, and every step reports its own score, tokens, cost and latency. The main job for visitors is comparing providers role by role, not just getting code.

## Operating Context
- One page: a task form (description, provider per role, minimum score, maximum iterations), a live timeline of steps streamed from `POST /api/run`, and the final result (status, score, review issues, generated files).
- Runs take tens of seconds to minutes and can be cancelled.
- Visitors may open it on a laptop or a phone.

## Capabilities and Constraints
- Next.js 16 App Router, React 19, Tailwind CSS 4. UI component library: Base UI (user's choice).
- UI language: English.
- Cost is shown per call from a price table by model id; unknown models show "cost unknown", never $0.
- Generated code is never executed; the reviewer judges by reading.
- `/api/run` has no authentication or rate limit (undecided; documented as a known limitation).

## Brand Commitments
- Name: Code Council.
- Visual brief from the owner: minimalist, terminal-style, light/soft colors, responsive.

## Evidence on Hand
No real run data, screenshots, testimonials or usage numbers yet. Do not fabricate sample runs presented as real.

## Product Principles
1. Make the comparison legible: provider, score, tokens, cost and latency per step must be scannable at a glance.
2. Show the process, not just the output: the planner → developer ⇄ reviewer loop is the story.
3. Be honest about numbers: unknown is shown as unknown.
4. Craft is part of the pitch: as a portfolio piece, the interface itself is evidence of skill.
