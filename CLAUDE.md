# Rezzi

Open-source, free, embeddable restaurant reservations for small businesses that cannot afford Dineplan or a technical integrator. Do one thing: let a diner book a table.

## Context store

Read the relevant file before working in its area. `context/decisions.md` is the source of truth for what is decided versus proposed.

@context/product.md
@context/decisions.md

Load on demand:
- `context/market.md` — Dineplan and competitor landscape, positioning, sources
- `context/options.md` — every open option with trade-offs and a recommendation
- `context/domain.md` — entities, booking states, availability rules, glossary
- `context/google.md` — Google Maps and Reserve with Google options
- `context/fair-usage.md` — free-tier limits, budget math, quotas, circuit breaker, metering design
- `context/infra.md` — Cloudflare account, Worker, D1 ids, deploy commands
- `context/roadmap.md` — phased plan and definition of done per phase

## Rules

- Scope guard: anything in "Out of scope" in `context/product.md` needs a decision entry before any code is written.
- Stack is decided (D-006): TypeScript, Hono, SQLite dialect. Hosted on Cloudflare free tiers, so every feature must respect `context/fair-usage.md`: per-venue quotas, cheap reads, few row writes, 10 ms CPU per request.
- South Africa first: SAST, ZAR, POPIA.
- Phases and gates are in `context/roadmap.md`; do not start a phase's work until the previous evaluation period has closed and the maintainer says go.
- Commands: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm deploy`. Run all three checks before committing.
- Contract-first: write `api/openapi.yaml` before implementing endpoints.
- This repo belongs to `IMasuluke`; the maintainer here is a collaborator. The maintainer has push access. Day-to-day work goes to `dev`; do not push to `main`, and only push when asked.
- Record every real decision in `context/decisions.md` (ID, status, date, why). Change a status instead of deleting history.
- Anything marked `UNVERIFIED` in the context files came from a secondary source or memory; verify it before relying on it.
- Zero-ops for the venue owner is a hard requirement. If a design needs the owner to run a server, edit DNS or write code, it fails the product.
- Treat diner personal data (name, phone, email) as sensitive: minimal collection, retention limit, deletion on request (POPIA and GDPR).
- No comments in code unless the why is non-obvious. Keep responses concise.
- Keep context files compact. Update them when reality changes; do not append stale notes.
