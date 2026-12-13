# Roadmap

Accepted shape (D-022, D-030, D-031): five phases, each followed by an evaluation period. Work for a phase does not start until the previous evaluation has closed and the maintainer says go.

```mermaid
flowchart LR
    P0[P0 Foundations - done] --> P1[P1 Engine + dashboard]
    P1 --> E1{{Eval 1}}
    E1 --> P2[P2 Diner surface]
    P2 --> E2{{Eval 2}}
    E2 --> P3[P3 Integrate]
    P3 --> E3{{Eval 3}}
    E3 --> P4[P4 Notify]
    P4 --> E4{{Eval 4}}
    E4 --> P5[P5 Grow]
```

## Proposed re-sequencing after the Google-first pivot (D-048, pending confirmation)
- P1 Engine + dashboard: unchanged, but onboarding is designed for minimum configuration (D-049) and includes a guided "add the link to your Google listing" step (manual R1). Privacy policy and terms pages move into P1 because Google verification needs them (D-051).
- P2 Google connect (new): incremental `business.manage` consent, location picker, prefill name, address, phone and hours from the Business Profile, create and maintain the reservation link through the Place Actions API, "Live on Google" status and link health check.
- Then Diner surface (website embed), Integrate, Notify, Grow as before.
- Parallel track, not a phase: Business Link or Reserve with Google partnership once the operating entity and traction exist (`google.md` R2, R3).

## Gates every evaluation period must clear (D-031)
1. Zero overbookings in a 1,000-parallel-request test on the last seats.
2. A simulated 50-venue peak day uses under 50% of every daily free-tier limit (`fair-usage.md`).
3. p95 availability response under 300 ms.
4. A timed walkthrough: a non-technical owner completes setup and a first booking in under 15 minutes.
Each phase adds its own criteria below. Evidence before real venues is synthetic load plus a mock service modelled on Umami Smokehouse (D-025, D-019).

## P0 Foundations (done 2026-12-13)
Monorepo, Hono Worker, D1, CI, OpenAPI skeleton, production on `rezzi.thelowlydev.com`, staging Worker and D1, licenses, decision log.
Still to do in P0: Cloudflare API token and GitHub secrets for CI deploys (D-035); `design/BRIEFING.md` (D-036); `/spec-check` on `plans/2026-12-13-rezzi-phase-1.md` and the spikes it lists; Umami Smokehouse model data.

## P1 Engine + owner dashboard
Scope: Google sign-in, venue setup, hours and service periods, closures, seat cap and sitting length, availability, create and cancel booking, owner day list that auto-refreshes, manual booking, blocks, staff PIN view, booking detail, hosted booking page (functional, minimal), per-venue quota metering and rate limits, signup waitlist at the 50-venue cap with Turnstile, CSV export, usage check job and alerts (D-040).
No embed, no email (D-024).
Exit: gates above, plus metering proven against the quota table, plus tenant isolation tests.

## P2 Diner surface
Scope: designed booking page, embeddable web component with iframe fallback, confirmation page with saved cancel and modify link, add-to-calendar file, accessibility pass (keyboard, screen reader, contrast), English message catalogue, privacy and fair-usage pages.
Exit: embed verified on Wix, Squarespace, WordPress and plain HTML; accessibility audit clean on the booking flow; gates above.

## P3 Integrate
Scope: webhooks with signed payloads and retries, API keys, ICS feed for owners, JSON-LD on the booking page, Google Business Profile guide, OpenAPI published with a typed client.
Exit: a third-party developer integrates from the docs alone; webhook delivery stays within the fair-usage quota table.

## P4 Notify
Scope: transactional email (confirmation, cancellation, owner alerts), optional reminders, magic-link sign-in as an additional method, request-to-book per-venue mode.
Exit: delivery rate and bounce handling verified; email volume within the daily quota table.

## P5 Grow
Scope: WordPress plugin or shortcode, self-host guide and image, i18n contributions (Afrikaans, isiZulu), table-based availability strategy if demanded.
Exit: a third party completes a self-host install from the guide.

## Before the public-launch gate (not a phase)
Name clearance (D-015), legal documents for THELOWLYDEV (Pty) Ltd (D-034), POPIA review of the cross-border disclosure (D-032), moving off the maintainer's Cloudflare account (D-023), venue cap and waitlist live (D-020, D-026).

## Test emphasis
Concurrency on the last seats, sitting-length overlap across slots, timezone correctness, idempotent retries, tenant isolation, free-tier metering, embed rendering across site builders, accessibility.
