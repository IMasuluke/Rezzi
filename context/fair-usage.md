# Fair usage and free-tier budget

Rezzi's hosted service runs on free tiers. Every venue shares the same daily limits, so usage constraints are a product feature, not an afterthought. Heavy cases are handled one by one (D-017); the system below keeps the platform inside the limits until a human steps in.

## Platform limits we must stay under
Source: [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [Durable Objects limits](https://developers.cloudflare.com/durable-objects/platform/limits/). Confirm before launch; limits change.

| Resource | Free limit | Notes |
|---|---|---|
| Worker requests | 100,000 per day | Resets 00:00 UTC; over the limit returns Error 1027 |
| Worker CPU | 10 ms per request | No heavy work in the request path |
| D1 rows read | 5,000,000 per day | Queries fail once exceeded (enforced from 2026-09-01 per changelog) |
| D1 rows written | 100,000 per day | Same enforcement; tightest limit for a booking product |
| D1 storage | 5 GB account, 500 MB per database | One shared database for all venues fits |
| Durable Objects (SQLite) | 100,000 requests per day, same row limits | Free plan allows SQLite-backed only; per-object storage cap UNVERIFIED (1 GB vs 5 GB conflict in docs) |

Static assets (widget script, dashboard bundle) should not count against Worker requests. UNVERIFIED; confirm and design the widget as a static asset either way.
Country-level note: the resets at 00:00 UTC is 02:00 SAST, a quiet hour, which suits South Africa.

## Budget math (all venues share the daily limits)
Assume 100 active venues as the first capacity target.
- Requests: 100,000 / 100 = about 1,000 per venue per day.
- Writes: one booking costs about 6 row writes (booking, guest upsert, slot counter, event log, notification record, webhook record). 100,000 / 6 gives roughly 16,000 bookings per day platform-wide, about 160 per venue. A small venue does 10 to 60.
- Reads: availability is the heavy path. If one availability check reads about 150 rows, 5,000,000 / 150 gives about 33,000 checks per day, around 330 per venue. Too tight, so:
  - keep a per-day, per-slot counter table so one day's availability reads at most about 20 rows
  - cache availability responses at the edge for 30 to 60 seconds per venue and date
  - widget fetches one day at a time, never a month

## Per-venue quotas (proposed starting values, tune with data)
| Limit | Soft (warn) | Hard (reject) |
|---|---|---|
| Public API requests per venue per day | 1,500 | 3,000 |
| Bookings created per venue per day | 150 | 300 |
| Booking horizon | 90 days ahead | 90 days ahead |
| Public requests per IP | 60 per minute | 120 per minute |
| Webhook endpoints per venue | 3 | 3 |
| Webhook deliveries per venue per day | 500 | 1,000 |
| Emails per venue per day | 200 | 400 |
| Venues per owner account | 3 | 3 |
| Staff users per venue | 5 | 5 |
| CSV exports | 1 per hour | 1 per hour |
| Guest and booking retention | 12 months | 12 months |
| Inactive venue (no bookings 90 days) | notice, then paused | paused |

Soft limit: owner sees a dashboard notice and we get an alert. Hard limit: public booking requests for that venue return a clear, friendly error and the owner is told to contact us. Creating a booking is always the last thing to degrade.

## Platform circuit breaker
Meter against the account-wide daily limits.
| Usage of any daily limit | Action |
|---|---|
| 70% | Alert the maintainers |
| 85% | Pause non-essential work: webhook retries, calendar feed refresh, CSV export, new venue sign-ups |
| 95% | Booking creation and cancellation only; availability served from cache; everything else deferred to after the 00:00 UTC reset |

## Metering design
- Per-venue counters live in the venue's serialised writer (a Durable Object per venue, which also serialises capacity changes). Counters flush to D1 in batches, not per request, to save row writes.
- Account-wide usage is read from Cloudflare's analytics on a schedule, not computed per request.
- Rate limiting at the edge for per-IP limits; Cloudflare Turnstile on the public booking form.
- Expensive queries (exports, reports) run off-peak or on demand with the hourly limit.

## Signup gating
Hosted capacity is a budget. Cap total venues (start at 50, raise as measured headroom allows) with a waitlist beyond the cap. This is the main lever that keeps the free tier safe.

## Case by case
When a venue nears its limits: contact the owner, review the cause (bot traffic, bad embed polling), then offer in order: fix the cause, raise their quota, move them to self-hosting with our help, or sponsor-funded capacity. Anything that costs money or involves charging escalates as a money-cost decision (D-014).

## Public fair-usage policy
Publish a short plain-language page (limits above, what happens at the limit, how to ask for more, how to export and leave). Link it from sign-up and the dashboard footer.
