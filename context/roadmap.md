# Roadmap

Phases are proposals pending the planning Q&A. Each ends with something a real venue can use. After every phase there is an evaluation period (D-022): ship, observe against the exit criteria, then decide to proceed, adjust or stop. Phase boundaries and evaluation criteria are being defined in the planning Q&A and will replace this table.

P0 scaffold and first deploy are done: monorepo, Hono Worker, D1, CI, alpha at https://rezzi.thelowlydev.workers.dev (see `infra.md`).

| Phase | Goal | Done when |
|---|---|---|
| P0 Foundations | Decisions D-006 to D-011 and D-016 accepted; OpenAPI contract for venues, availability, bookings; repo scaffold, CI, license files | Contract lints clean; the Hartbeespoort pilot venue confirmed |
| P1 Booking core | Venue setup, hours, capacity, availability, create and cancel booking, concurrency-safe, per-venue quota metering and rate limits | Property tests prove no overbooking under parallel requests |
| P2 Owner dashboard | Magic-link login, day list, confirm and cancel, manual booking, blocks, CSV export | Owner can run a service from a phone |
| P3 Diner surface | Hosted booking page, embeddable widget, confirmation and cancel emails, accessibility pass | Embed works on Wix, Squarespace, WordPress and plain HTML |
| P4 Integrate | Webhooks, ICS feed, API keys, JSON-LD, Google Business Profile guide | Pilot venues live and taking real bookings |
| P5 Grow | WordPress plugin, optional SMS plugin, self-host guide and Docker image, i18n | Third-party self-host install reported working |
| Later | Table-based availability, waitlist, Reserve with Google partnership, optional geocoding | Triggered by real demand only |

## Test emphasis
Concurrency on the last seats, DST boundaries, timezone correctness, idempotent retries, tenant isolation, embed rendering across site builders, email delivery, accessibility.
