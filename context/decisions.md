# Decisions

Statuses: Accepted (stated by the maintainer), Proposed (recommended, awaiting confirmation), Open (needs input). Update status in place and add a date; do not delete rows.

| ID | Decision | Status | Date | Why |
|---|---|---|---|---|
| D-001 | Product is open source | Accepted | 2026-12-13 | Maintainer brief |
| D-002 | Core booking is free | Accepted | 2026-12-13 | Maintainer brief |
| D-003 | Scope is reservations only, stripped-down Dineplan core | Accepted | 2026-12-13 | Maintainer brief |
| D-004 | Must be integratable into other sites and systems | Accepted | 2026-12-13 | Maintainer brief |
| D-005 | Target market: small businesses that cannot afford Dineplan or an integrator | Accepted | 2026-12-13 | Maintainer brief |
| D-006 | Stack: TypeScript, Hono, SQLite dialect (D1 hosted, libSQL self-hosted); Preact or Lit widget; React dashboard. TypeScript over Go confirmed; framework and widget library details still proposed | Accepted | 2026-12-13 | Maintainer confirmed TS over Go; one codebase on free tier and self-host; see options.md §STACK |
| D-007 | Delivery: businesses sign up to a hosted multi-tenant service; self-host from the same codebase stays possible | Accepted | 2026-12-13 | Maintainer: this is something businesses sign up to |
| D-008 | Integration order: link, embed, API plus webhooks, ICS, then WordPress plugin | Proposed | 2026-12-13 | Lowest owner effort first |
| D-009 | Availability: covers per slot behind a strategy interface | Proposed | 2026-12-13 | No table setup for owners |
| D-010 | Owner auth: magic link; diners tokenised links, no accounts | Proposed | 2026-12-13 | No password surface |
| D-011 | License: AGPL-3.0 server, MIT widget and SDKs | Accepted | 2026-12-13 | Maintainer said yes; repo owner sign-off still tracked in D-016 |
| D-012 | Google: G0 booking link and G1 JSON-LD in v1; Reserve with Google parked | Proposed | 2026-12-13 | See google.md |
| D-013 | Maps features: deep link only in MVP; no paid Maps API on a shared key | Proposed | 2026-12-13 | Avoid open-ended cost |
| D-014 | Sustainability model for the hosted free tier. Stay inside free tiers via fair usage (D-017); anything that costs money is a separate money decision | Open | 2026-12-13 | See options.md §SUSTAIN and fair-usage.md |
| D-015 | Name "Rezzi" cleared (trademark, domain, "Make a Rezzy" collision) | Open | 2026-12-13 | Check before public launch |
| D-016 | Governance: `IMasuluke` agrees on license, stack, branching and review rules. Maintainer is now a collaborator with push access; work goes to `dev` | Open | 2026-12-13 | Repo is owned by IMasuluke; collaborator access confirmed by maintainer |
| D-017 | Fair-usage policy with per-venue quotas, a platform circuit breaker and a signup cap keeps the hosted service inside free tiers; heavy venues are handled case by case | Accepted | 2026-12-13 | Maintainer: constraints and rate limits needed; case by case near limits. Numbers in fair-usage.md are proposed |
| D-018 | South Africa first: SAST, ZAR, POPIA, local venue types, SA phone formats | Accepted | 2026-12-13 | Maintainer |
| D-019 | Pilot candidate: a venue "like Umami" in Hartbeespoort; not confirmed or contacted | Open | 2026-12-13 | Maintainer, wording to be confirmed |

## Open questions for the maintainer
1. Name and contact for the Hartbeespoort pilot venue; is "Umami" the actual venue name?
2. Does `IMasuluke` agree with AGPL, TypeScript and the fair-usage approach (D-016)?
3. Initial hosted venue cap (proposed 50) and the per-venue quota numbers in `fair-usage.md`.
4. Domain and brand: confirm "Rezzi" (D-015).
5. SMS or WhatsApp reminders for South African diners: wanted in v1 (costs money) or email only?
