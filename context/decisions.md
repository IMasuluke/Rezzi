# Decisions

Statuses: Accepted (stated by the maintainer), Proposed (recommended, awaiting confirmation), Open (needs input). Update status in place and add a date; do not delete rows.

| ID | Decision | Status | Date | Why |
|---|---|---|---|---|
| D-001 | Product is open source | Accepted | 2026-12-13 | Maintainer brief |
| D-002 | Core booking is free | Accepted | 2026-12-13 | Maintainer brief |
| D-003 | Scope is reservations only, the core of a commercial reservation platform, stripped down | Accepted | 2026-12-13 | Maintainer brief |
| D-004 | Must be integratable into other sites and systems | Accepted | 2026-12-13 | Maintainer brief |
| D-005 | Target market: small businesses that cannot afford a paid reservation platform or an integrator | Accepted | 2026-12-13 | Maintainer brief |
| D-006 | Stack: TypeScript, Hono, SQLite dialect (D1 hosted, libSQL self-hosted); Preact or Lit widget; React dashboard. TypeScript over Go confirmed; framework and widget library details still proposed | Accepted | 2026-12-13 | Maintainer confirmed TS over Go; one codebase on free tier and self-host; see options.md §STACK |
| D-007 | Delivery: businesses sign up to a hosted multi-tenant service; self-host from the same codebase stays possible | Accepted | 2026-12-13 | Maintainer: this is something businesses sign up to |
| D-008 | Integration order: link, embed, API plus webhooks, ICS, then WordPress plugin | Proposed | 2026-12-13 | Lowest owner effort first |
| D-009 | Availability: total seat cap plus a typical sitting length (dwell time); a booking holds its seats across overlapping slots; behind an `AvailabilityStrategy` interface so table-based can follow | Accepted | 2026-12-13 | Maintainer chose seat cap + dwell; realistic without table setup |
| D-010 | Owner auth: Sign in with Google (OAuth); diners have no accounts, only tokenised cancel/modify links. Magic link and other methods are a later addition | Accepted | 2026-12-13 | Maintainer chose Google sign-in; avoids email sending and password storage in early phases |
| D-011 | License: AGPL-3.0 server, MIT widget and SDKs | Accepted | 2026-12-13 | Maintainer said yes; repo owner sign-off still tracked in D-016 |
| D-012 | Google: booking link on the Business Profile is the first channel (see D-048); JSON-LD on the booking page; Reserve with Google partnership parked as a later track | Proposed | 2026-12-13 | Superseded in detail by google.md research and D-048 |
| D-013 | Maps features: deep link only in MVP; no paid Maps API on a shared key | Proposed | 2026-12-13 | Avoid open-ended cost |
| D-014 | Sustainability model for the hosted free tier. Stay inside free tiers via fair usage (D-017); anything that costs money is a separate money decision | Open | 2026-12-13 | See options.md §SUSTAIN and fair-usage.md |
| D-015 | Name "Rezzi" cleared (trademark, domain, "Make a Rezzy" collision) | Open | 2026-12-13 | Check before public launch |
| D-016 | Governance: `IMasuluke` agrees on license, stack and fair-usage approach. Maintainer is a collaborator with push access; day-to-day work goes to `dev` | Accepted | 2026-12-13 | Maintainer reports IMasuluke agrees to all of it. Branching and review rules still to define |
| D-017 | Fair-usage policy with per-venue quotas, a platform circuit breaker and a signup cap keeps the hosted service inside free tiers; heavy venues are handled case by case | Accepted | 2026-12-13 | Maintainer: constraints and rate limits needed; case by case near limits. Numbers in fair-usage.md are proposed |
| D-018 | South Africa first: SAST, ZAR, POPIA, local venue types, SA phone formats | Accepted | 2026-12-13 | Maintainer |
| D-019 | Proof-of-concept venue: Umami Smokehouse, Hartbeespoort. No contact; used as a realistic reference venue, not a live pilot | Accepted | 2026-12-13 | Maintainer |
| D-020 | Hosted venue cap of 50 at launch | Accepted | 2026-12-13 | Maintainer |
| D-021 | Reminders are email only, and only in a later phase | Accepted | 2026-12-13 | Maintainer |
| D-022 | Rollout is multi-phase with an evaluation period between phases | Accepted | 2026-12-13 | Maintainer |
| D-023 | Alpha deployed to the maintainer's Cloudflare account on workers.dev; move to a project-owned account before public launch | Accepted | 2026-12-13 | Fastest way to settle configuration; see infra.md |
| D-024 | Phase 1 = booking engine + owner dashboard, hosted booking page only; no embed, no email | Accepted | 2026-12-13 | Maintainer; smallest independently evaluable slice |
| D-025 | Evaluation evidence before real venues: synthetic load and concurrency tests against the free-tier budget, plus a mock service modelled on Umami Smokehouse | Accepted | 2026-12-13 | Maintainer |
| D-026 | Venues join by open signup with a waitlist beyond the 50-venue cap | Accepted | 2026-12-13 | Maintainer; needs signup abuse controls (Turnstile, verified Google identity) |
| D-027 | Early-phase confirmation: on-screen confirmation page with saved cancel/modify link and add-to-calendar file; owner watches an auto-refreshing dashboard | Accepted | 2026-12-13 | Maintainer; email notifications are a later phase (D-021) |
| D-028 | Diner contact: phone required (SA format validation), email optional | Accepted | 2026-12-13 | Maintainer |
| D-029 | Staff access: one owner login plus a shared venue-PIN staff view; no individual staff accounts yet | Accepted | 2026-12-13 | Maintainer |
| D-030 | Rollout order: P1 engine + dashboard, P2 diner surface (polished page, embed, accessibility), P3 integrate (webhooks, ICS, API keys, Google link, JSON-LD), P4 notify (email, reminders), P5 grow (WordPress plugin, self-host guide); evaluation period after each | Accepted | 2026-12-13 | Maintainer |
| D-031 | Exit gates per phase: zero overbookings in a 1,000-parallel-request test; simulated 50-venue peak day under 50% of every daily free-tier limit; p95 availability under 300 ms; timed owner walkthrough of setup plus first booking under 15 minutes | Accepted | 2026-12-13 | Maintainer |
| D-032 | Data residency: D1 in WEUR (no African region); disclose cross-border processing in the privacy policy; minimal PII and retention limits; revisit if a venue requires SA-resident data | Accepted | 2026-12-13 | Maintainer |
| D-033 | Booking confirmation: auto-confirm by default; request-to-book is an optional per-venue mode added later | Accepted | 2026-12-13 | Maintainer |
| D-034 | Operating entity: THELOWLYDEV (Pty) Ltd operates the hosted service; legal documents (terms, privacy, fair usage) written for it before public launch | Accepted | 2026-12-13 | Maintainer |
| D-035 | Work is agent-driven: feature branches merge to `dev` freely with no branch protection and no PR gate. Every push to `dev` runs checks, then migrates and deploys staging, smoke-tests it, then migrates and deploys production and smoke-tests that. `main` is not used yet. Deploy needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets (pending) | Accepted | 2026-12-13 | Maintainer: deploy freely on merge to dev. Supersedes the earlier staging-then-main flow |
| D-036 | UI design: write `design/BRIEFING.md`, produce designs in Claude Design, import, then implement | Accepted | 2026-12-13 | Maintainer |
| D-037 | New-venue defaults: sitting 90 min, slots every 30 min, lead time 2 h, cutoff 1 h, horizon 60 days, free cancellation until 2 h before, max party 8 (larger groups told to phone) | Accepted | 2026-12-13 | Maintainer; all editable per venue |
| D-038 | Diner pages are English only in the first release; all strings in a message catalogue so Afrikaans and isiZulu can be contributed | Accepted | 2026-12-13 | Maintainer |
| D-039 | Hosted service lives at `rezzi.thelowlydev.com` (subdomain, no new spend) until the name is cleared (D-015) | Accepted | 2026-12-13 | Maintainer; live |
| D-040 | Ops alerts: Cloudflare usage notifications plus a scheduled usage check that opens a labelled GitHub issue at 70/85/95% | Accepted | 2026-12-13 | Maintainer |
| D-041 | Guest data is per-venue only; venues may flag no-shows on their own guests; no cross-venue sharing or platform-wide scoring | Accepted | 2026-12-13 | Maintainer; keeps POPIA exposure low |
| D-048 | Pivot: the first product is for Google Business Profile holders. An admin portal captures minimum business details and Rezzi puts a reservation button on their Google listing; website embed becomes secondary | Proposed | 2026-12-13 | Maintainer direction 2026-12-13; mechanism per google.md R1 |
| D-049 | Minimum configuration: after Google sign-in the owner confirms business name, seat count and opening hours (prefilled from the Business Profile once connected); everything else uses D-037 defaults | Proposed | 2026-12-13 | Maintainer: minimal configuration, it just works |
| D-050 | Connect Google Business Profile is a separate, incremental consent (`business.manage`) so basic sign-in and manual link pasting work before Google approves API access | Proposed | 2026-12-13 | Approval and verification are long-lead and outside our control |
| D-051 | Start long-lead Google items now: Business Profile API access application, OAuth app verification, privacy policy and terms pages live, a qualifying verified Business Profile (60+ days, with website) to apply with | Proposed | 2026-12-13 | See google.md R1 prerequisites |

## Open design questions (the maintainer does not need to answer these)
Resolved in `/spec-design` before Phase 1 code: atomic multi-slot capacity check on D1 (single conditional insert plus counter update in one batch versus a Durable Object per venue); Google OAuth session and CSRF design; staff PIN brute-force limits; slot-load table shape; usage metering without burning row writes.
