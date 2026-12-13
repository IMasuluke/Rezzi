# Infrastructure

Alpha, deployed 2026-12-13 to Cloudflare free tier.

| Item | Value |
|---|---|
| Cloudflare account | The maintainer's personal account (`thelowlydev`), `f8d44f1c1aa26fe984179d5b332c2e87`. Move to a project-owned account before public launch (D-023) |
| Worker | `rezzi` at https://rezzi.thelowlydev.workers.dev |
| D1 database | `rezzi`, id `cb9e3704-a577-4402-9607-543de18f1d57`, location hint WEUR (no African hint exists) |
| Static assets | `apps/api/public`, served without invoking the Worker (`run_worker_first: ["/api/*"]`), so page views do not spend the 100k daily Worker requests |
| Custom domain | None yet; `workers.dev` only (D-015 name clearance first) |
| CI | GitHub Actions: lint, typecheck, test. No deploy job yet; needs a scoped Cloudflare API token secret |

## Commands
```bash
pnpm --filter @rezzi/api migrate:remote   # apply D1 migrations
pnpm deploy                               # wrangler deploy
pnpm --filter @rezzi/api types            # regenerate worker-configuration.d.ts after editing wrangler.jsonc
```

## Rules
- Migrations are forward-only SQL files in `apps/api/migrations`, numbered `NNNN_name.sql`. Apply to remote before deploying code that needs them.
- D1 and the Worker are metered on a shared free tier; read `fair-usage.md` before adding any query or route.
