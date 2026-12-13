# Rezzi

Free, open-source table reservations for small restaurants. A diner books a table; the venue sees it on a phone. No server to run, no monthly bill, no developer needed.

Status: pre-alpha. Alpha deployment: https://rezzi.thelowlydev.workers.dev

## Layout
- `apps/api` — Hono API on Cloudflare Workers with D1 (AGPL-3.0)
- `packages/widget` — embeddable booking widget (MIT)
- `api/openapi.yaml` — API contract, written before the implementation
- `context/` — product, decisions, options, domain and fair-usage notes

## Develop
```bash
pnpm install
pnpm test
pnpm typecheck
pnpm lint
pnpm --filter @rezzi/api migrate:local
pnpm dev
```

## Deploy
```bash
pnpm --filter @rezzi/api migrate:remote
pnpm deploy
```
Needs `wrangler login` (or a Cloudflare API token) first. See `context/infra.md`.

## License
Server: AGPL-3.0-only (`LICENSE`). Widget and client SDKs: MIT (`packages/widget/LICENSE`).
