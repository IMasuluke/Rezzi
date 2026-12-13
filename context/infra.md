# Infrastructure

Alpha and staging, deployed 2026-12-13 to Cloudflare free tier.

| Item | Value |
|---|---|
| Cloudflare account | The maintainer's personal account (`thelowlydev`), `f8d44f1c1aa26fe984179d5b332c2e87`. Move to a project-owned account before public launch (D-023) |
| Production Worker | `rezzi` at https://rezzi.thelowlydev.com (custom domain, D-039) and https://rezzi.thelowlydev.workers.dev |
| Staging Worker | `rezzi-staging` at https://rezzi-staging.thelowlydev.workers.dev, own D1 `rezzi-staging` id `5ee9790c-b4a6-4bf0-877d-ed549b7cbc14` |
| D1 database | `rezzi`, id `cb9e3704-a577-4402-9607-543de18f1d57`, location hint WEUR (no African hint exists) |
| Static assets | `apps/api/public`, served without invoking the Worker (`run_worker_first: ["/api/*"]`), so page views do not spend the 100k daily Worker requests |
| Custom domain | `rezzi.thelowlydev.com` on the maintainer's zone; revisit after name clearance (D-015) |
| CI | `ci.yml` checks on PRs and pushes; `deploy.yml` on every push to `dev`: checks, staging migrate and deploy, smoke test, production migrate and deploy, smoke test (D-035). Deploy steps skip until the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets exist. Token needs: Account Workers Scripts Edit, D1 Edit; Zone Workers Routes Edit and DNS Edit on thelowlydev.com |

## Commands
```bash
pnpm --filter @rezzi/api migrate:remote   # apply D1 migrations
pnpm deploy                               # production
pnpm --filter @rezzi/api migrate:staging  # staging D1 migrations
pnpm --filter @rezzi/api deploy:staging   # staging Worker
pnpm --filter @rezzi/api types            # regenerate worker-configuration.d.ts after editing wrangler.jsonc
```

## Rules
- Migrations are forward-only SQL files in `apps/api/migrations`, numbered `NNNN_name.sql`. Apply to remote before deploying code that needs them.
- D1 and the Worker are metered on a shared free tier; read `fair-usage.md` before adding any query or route.
