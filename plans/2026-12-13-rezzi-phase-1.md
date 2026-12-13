# Rezzi Phase 1: Booking engine and owner dashboard

Status: technical design drafted 2026-12-13, awaiting `/spec-check`. Inputs: `context/` (decisions D-001 to D-041), `context/fair-usage.md`, `context/roadmap.md`.

## Scope (from D-024)
Google sign-in, venue setup, hours and closures, seat cap and sitting length, availability, create and cancel booking, owner day list, manual booking, blocks, staff PIN view, minimal hosted booking page, per-venue quotas and rate limits, signup waitlist at the 50-venue cap, CSV export, usage check job with alerts. No embed, no email.

## §ARCH

```mermaid
graph LR
    D[Diner phone] -->|/v/slug| W
    O[Owner] -->|/app| W
    S[Staff tablet] -->|/app staff PIN| W
    subgraph CF[Cloudflare free tier]
      W[Worker: Hono API + page router]
      A[(Static assets: booking SPA, dashboard SPA)]
      DB[(D1 rezzi)]
      AE[(Analytics Engine: usage meter)]
      CR[Cron trigger every 10 min]
      RL[Rate Limiting binding]
      W --> A
      W --> DB
      W --> AE
      W --> RL
      CR --> DB
      CR --> AE
    end
    W -->|verify token| TS[Turnstile]
    W -->|OAuth code exchange, JWKS| G[Google OAuth]
    CR -->|usage query| CFAPI[Cloudflare analytics API]
    CR -->|open issue| GH[GitHub API]
```

Decisions in this design:
- One Worker serves the API and the two SPAs. `run_worker_first` covers `/api/*`, `/v/*`, `/app/*`. Assets (JS, CSS, images) never hit the Worker.
- Booking page and dashboard are two Vite builds copied into `apps/api/public/`: `apps/booking` (Preact, small, cheap phones, becomes the P2 widget core) and `apps/dashboard` (React, per stack default).
- D1 is the only system of record. No Durable Objects in P1.
- Concurrency control is a database constraint (ADR-001).
- Sessions are stateless signed cookies (ADR-002).
- Metering uses Analytics Engine plus a cron job (ADR-003).

### §ALT
- **§ALT-DO** Durable Object per venue as a serialised writer and as the realtime channel. Pro: simple mental model, WebSocket push for the dashboard. Con: second metered product (100k requests per day, shared across venues), more moving parts. Revisit only if the D1 constraint approach fails the 1,000-parallel gate.
- **§ALT-NEXT** Separate Worker for API and Pages for SPAs. Con: two deploy units, cross-origin cookies and CORS. Rejected.
- **§ALT-PG** Postgres via Hyperdrive. Con: not free, not zero-ops. Rejected (D-006).

## §FLOWS

### Primary: diner books a table
```mermaid
sequenceDiagram
    participant D as Diner browser
    participant W as Worker
    participant E as Edge cache
    participant DB as D1
    D->>W: GET /v/umami-smokehouse
    W->>DB: venue by slug (1 row)
    W-->>D: booking SPA shell
    D->>W: GET /api/v1/venues/{slug}/availability?date&party
    W->>E: cache lookup (venue, date, party)
    alt miss
        W->>DB: venue config row + seat_load rows for the day
        W->>W: generate slots, apply lead time, cutoff, closures
        W->>E: store 30 s
    end
    W-->>D: slots[{start, bookable}]
    D->>W: POST /api/v1/venues/{slug}/bookings (Idempotency-Key, Turnstile token)
    W->>W: rate limit, Turnstile verify, validate, re-check rules
    W->>DB: batch: booking insert, seat_load upserts, guest upsert, event insert
    DB-->>W: committed
    W-->>D: 201 booking + manage link
    D->>D: confirmation page, cancel link, add-to-calendar file
```

### Edge: last seats race and retry
```mermaid
sequenceDiagram
    participant A as Diner A
    participant B as Diner B
    participant W as Worker
    participant DB as D1
    A->>W: POST booking, 4 seats, last 4 free
    B->>W: POST booking, 2 seats, same slot
    W->>DB: batch A
    W->>DB: batch B
    DB-->>W: A commits (held 24 of 24)
    DB-->>W: B fails CHECK (held 26 > 24), whole batch rolled back
    W-->>A: 201
    W-->>B: 409 slot_full with next available slots
    Note over A,W: A's network drops; A retries same Idempotency-Key
    A->>W: POST booking (same key)
    W->>DB: batch, UNIQUE (venue, key) violated, rolled back
    W->>DB: select existing booking
    W-->>A: 200 same booking, no double hold
```

### Owner sign-in
```mermaid
sequenceDiagram
    participant O as Owner browser
    participant W as Worker
    participant G as Google
    O->>W: GET /api/v1/auth/google/start
    W-->>O: 302 Google, state + nonce + PKCE challenge in signed short-lived cookie
    O->>G: consent
    G-->>O: 302 /api/v1/auth/google/callback?code&state
    O->>W: callback
    W->>G: exchange code (client secret, PKCE verifier)
    G-->>W: id_token
    W->>W: verify signature (cached JWKS), iss, aud, exp, nonce, email_verified
    W->>DB: upsert owner by google sub
    W-->>O: 302 /app + __Host- session cookie
```

## §DATA

Graph checklist (`standards/best-practices.md` section 4): no relationships with their own properties, no multi-level traversal, structure is stable, no path-finding. Relational (SQLite on D1).

```mermaid
erDiagram
    OWNER ||--o{ VENUE : owns
    OWNER ||--o{ WAITLIST_ENTRY : queues
    VENUE ||--o{ GUEST : knows
    VENUE ||--o{ BOOKING : holds
    GUEST ||--o{ BOOKING : makes
    VENUE ||--o{ SEAT_LOAD : tracks
    BOOKING ||--o{ BOOKING_EVENT : logs
    PLATFORM_SETTING {
        text key PK
        text value
    }
    OWNER {
        text id PK
        text google_sub UK
        text email
        text name
        int session_version
        int is_admin
        int created_at
    }
    VENUE {
        text id PK
        text owner_id FK
        text slug UK
        text name
        text tz
        text config_json
        int config_version
        text staff_pin_hmac
        int throttle_until
        text status
        int created_at
    }
    GUEST {
        text id PK
        text venue_id FK
        text phone_e164
        text name
        text email
        int no_show_count
        int last_booking_at
    }
    BOOKING {
        text id PK
        text venue_id FK
        text guest_id FK
        text kind
        text status
        int start_utc
        int party_size
        int sitting_min
        text source
        text notes
        text manage_token_hash
        text idempotency_key
        int created_at
    }
    SEAT_LOAD {
        text venue_id PK
        int bucket PK
        int held
        int cap
    }
    BOOKING_EVENT {
        text id PK
        text venue_id
        text booking_id FK
        text type
        text actor
        text data_json
        int at
    }
    WAITLIST_ENTRY {
        text id PK
        text owner_id FK
        text draft_json
        int created_at
        int promoted_at
    }
```

### Key design points
- **Config as JSON on the venue row**: hours, service periods, closures, rules (sitting, grid, lead, cutoff, horizon, cancel window, max party, seats, per-period overrides). One row read serves availability. Validated by a schema at write; `config_version` bumps on change and keys the edge cache.
- **Time**: instants are UTC epoch seconds; venue `tz` is IANA (`Africa/Johannesburg`, no DST, but the code must pass a DST-zone test). Slot generation uses `Intl.DateTimeFormat`, no heavy date library.
- **Buckets**: seat accounting uses fixed 30-minute buckets. Slot interval and sitting length are multiples of 30 minutes. A 90-minute booking holds 3 buckets.
- **`seat_load`** (ADR-001):
```sql
CREATE TABLE seat_load (
  venue_id TEXT NOT NULL,
  bucket   INTEGER NOT NULL,
  held     INTEGER NOT NULL DEFAULT 0,
  cap      INTEGER NOT NULL,
  PRIMARY KEY (venue_id, bucket),
  CHECK (held >= 0 AND held <= cap)
) STRICT, WITHOUT ROWID;
```
  Booking: `INSERT ... ON CONFLICT (venue_id, bucket) DO UPDATE SET held = held + excluded.held` per bucket. Cancel: `held = held - n`. Cap change rewrites `cap` on future rows and fails if existing bookings exceed it.
- **Blocks** are bookings with `kind = 'block'` and no guest, so they hold seats through the same mechanism.
- **Guests** are per venue, keyed by normalised phone (D-028, D-041). Manage tokens are 128-bit random, only the SHA-256 hash is stored.
- **Write budget** per booking: booking row plus its two indexes, 3 bucket upserts, guest upsert plus index, one event row, so about 10 rows written. That gives roughly 10,000 bookings per day platform-wide, about 200 per venue at 50 venues. Keep secondary indexes to the minimum: `(venue_id, start_utc)` and `UNIQUE (venue_id, idempotency_key)`. Verify in spike S-2.
- **Retention**: cron deletes or anonymises guest PII 12 months after last booking (domain.md).

## §API

Contract file: `api/openapi.yaml`, extended first. No existing contract breaks (only `/api/v1/health` exists). Error shape stays `{error:{code,message}}`; add `details` where useful. Mutating requests require JSON and a same-origin `Origin` header.

| Area | Operation | Auth | Notes |
|---|---|---|---|
| Public | `GET /api/v1/venues/{slug}` | none | Name, address, policy text, rules the diner needs, cached |
| Public | `GET /api/v1/venues/{slug}/availability?date&party` | none | Slots with `bookable`; edge cached 30 s keyed by venue, date, party, `config_version` |
| Public | `POST /api/v1/venues/{slug}/bookings` | Turnstile | `Idempotency-Key` required; 201 new, 200 replay, 409 `slot_full`, 422 rule violation, 429 quota |
| Public | `GET /api/v1/manage/{token}` | token | Booking view for the diner |
| Public | `POST /api/v1/manage/{token}/cancel` | token | Allowed until the cancel window closes; later the diner is told to phone |
| Public | `GET /api/v1/manage/{token}/calendar.ics` | token | Add-to-calendar file |
| Auth | `GET /api/v1/auth/google/start`, `GET .../callback`, `POST /api/v1/auth/logout`, `GET /api/v1/me` | session | |
| Owner | `POST /api/v1/venues` | owner, Turnstile | Creates the venue or a waitlist entry (atomic cap check) |
| Owner | `GET /api/v1/owner/venues` | owner | Venues plus waitlist state |
| Owner | `GET`/`PATCH /api/v1/venues/{id}` | owner | Profile and config; `If-Match` on `config_version` |
| Owner or staff | `GET /api/v1/venues/{id}/bookings?date` | owner or staff | Day list, `ETag` plus `If-None-Match` so polling usually returns 304 |
| Owner or staff | `POST /api/v1/venues/{id}/bookings` | owner or staff | Manual booking, same engine as public |
| Owner or staff | `PATCH /api/v1/bookings/{id}` | owner or staff | Transitions: seated, completed, no_show, cancelled |
| Owner | `POST`/`DELETE /api/v1/venues/{id}/blocks` | owner | Seat holds |
| Owner | `PUT /api/v1/venues/{id}/staff-pin` | owner | Set or rotate |
| Staff | `POST /api/v1/staff/session` | PIN | Venue slug plus PIN; device cookie |
| Owner | `GET /api/v1/venues/{id}/export.csv` | owner | Rate limited to once an hour |
| Owner | `GET /api/v1/venues/{id}/usage` | owner | Own quota status for dashboard notices |

Admin actions (promote from waitlist, set cap, clear throttle) are scripts using `wrangler d1 execute` in P1; no admin UI.

### Contract tooling
`openapi-typescript` generates types; request validation uses hand-written valibot schemas typed against them; Node-side contract tests validate real responses against the spec. Ajv runtime compilation is not allowed on Workers, so it stays out of the Worker bundle.

## §UI
Figma designs: none exist. `design/BRIEFING.md` is written next (D-036); this section lists what the briefing must cover.

| Screen | Key components | API calls | States needing design |
|---|---|---|---|
| Booking page `/v/{slug}` | VenueHeader, PartyStepper, DatePicker, SlotGrid, DetailsForm, TurnstileBox, ConfirmationCard | venue, availability, create booking | loading skeleton, venue closed that day, no slots (suggest nearby dates), slot just taken (409 with alternatives), rate limited, quota reached, offline |
| Manage page `/v/{slug}/m/{token}` | BookingSummary, CancelDialog, CalendarButton | manage view, cancel, ics | cancelled, past cancel window, invalid or expired link |
| Sign in `/app` | GoogleButton | start auth | sign-in failed, waitlisted |
| Onboarding wizard | VenueForm, HoursEditor, SeatsAndSittingForm, RulesForm, ShareLinkCard with QR | create venue, patch config | validation errors, waitlist screen with position |
| Day view | DayPicker, BookingList, BookingCard, StatusBadge, AddBookingButton | day list (polled 90 s, paused when hidden), patch booking | empty day, loading, stale-data banner, offline |
| Booking detail | DetailDrawer, StatusActions, ConfirmDialog | get and patch booking | transition not allowed |
| Add booking and blocks | BookingForm (shared with diner form), BlockForm | create booking, blocks | slot full, outside hours |
| Settings | HoursEditor, ClosuresEditor, RulesForm, PinCard, UsageMeter, ExportButton | patch venue, staff PIN, usage, export | cap below existing bookings, quota warning |
| Staff view | day list subset | staff session, day list, patch booking | wrong PIN, locked out |

Reusable: SlotGrid, PartyStepper, DatePicker, BookingForm, StatusBadge, HoursEditor, ConfirmDialog, EmptyState, Toast, QR card. English strings in a message catalogue from day one (D-038). Accessibility: keyboard and screen reader across the whole diner flow, visible focus, contrast AA, touch targets 44 px.

## §EVENTS
Domain events are rows in `booking_events` (audit log, retention aware) and are named so P3 webhooks can emit them unchanged.

| Event | Producer | P1 consumers |
|---|---|---|
| `bookings.booking.created.v1` | booking engine | audit log, day-list version bump |
| `bookings.booking.status-changed.v1` | owner or staff action | audit log, day-list version bump |
| `bookings.booking.cancelled.v1` | diner, owner or staff | audit log, seat release |
| `venues.venue.created.v1` | venue creation | audit log |
| `venues.waitlist.joined.v1` | venue creation at cap | audit log |
| `platform.usage.threshold-crossed.v1` | cron usage check | GitHub issue, breaker level |

## §METERING AND LIMITS (links to `context/fair-usage.md`)
- Analytics Engine data point on a sample of public API requests (weight stored per point), written without awaiting. Free plan allows 100,000 data points and 10,000 read queries per day, so sampling is mandatory.
- Cron every 10 minutes: reads per-venue counts from Analytics Engine and account-wide Workers and D1 usage from the Cloudflare analytics API, sets `venues.throttle_until` for venues over their hard quota, sets `platform_settings.breaker_level` (0, 70, 85, 95), and opens or updates a labelled GitHub issue when a threshold is crossed (D-040).
- Request path reads the venue row it already needs for `throttle_until`, and caches `breaker_level` in the isolate for 30 seconds.
- Per-IP limits use the Rate Limiting binding (10 or 60 second windows only). Daily limits come from the cron mechanism, not the binding.
- Dashboard freshness is polling at 90 seconds with `ETag`, paused when the tab is hidden. Budget: 50 venues, 6 open hours a day, about 240 polls each, around 12,000 Worker requests a day, 12% of the daily limit.
- Hard quota messages are friendly 429s naming the venue contact path.

## §SECURITY
- Google OAuth authorisation code with PKCE, state and nonce, ID token verified with cached JWKS (Web Crypto, within the 10 ms CPU budget).
- Session cookie `__Host-` prefix, HttpOnly, Secure, SameSite=Lax; HMAC-signed payload with `owner_id`, `session_version`, expiry; no per-request D1 write. Logout everywhere bumps `session_version`.
- CSRF: SameSite=Lax plus `Origin` check plus JSON-only mutations.
- Staff PIN: 6 digits, stored as HMAC with a server pepper (slow hashes exceed 10 ms CPU), 5 failures per 15 minutes per venue and IP locks out; success sets a staff device cookie scoped to staff routes. Staff cannot change settings.
- Turnstile on public booking and on venue creation. Manage tokens hashed at rest.
- Tenant isolation: every query takes `venue_id` from the authenticated context, never from the body; a test suite asserts cross-tenant access fails for every route.
- PII: name, phone, optional email, notes. Not logged. Privacy and retention follow `domain.md`.
- Secrets as Worker secrets: Google client secret, session HMAC key, PIN pepper, Turnstile secret, Cloudflare analytics token, GitHub token for alert issues.
- Phone validation: lightweight E.164 and South African national formats, no heavy library (bundle and CPU).

## §TEST
Per `standards/best-practices.md` section 7, integration tests hit real SQLite semantics through the Workers test pool (local D1), no mocking of our own database.
- Unit: bucket math, slot generation across hours, closures, lead and cutoff, tz including a DST zone, phone normalisation, quota arithmetic.
- Integration: booking batch atomicity including rollback, idempotent replay, cancel releases seats, cap change failure, waitlist cap race, tenant isolation on every route, auth flow with a fake Google, PIN lockout.
- Concurrency gate: 1,000 parallel requests for the last seats on local workerd and again on staging; zero overbookings.
- Contract: every response validated against `api/openapi.yaml`.
- Load simulation: scripted 50-venue peak day against staging; read the account usage numbers afterwards to prove the under 50% gate.
- E2E (Playwright): owner onboarding and first booking timed against the 15 minute gate; booking flow; axe accessibility checks.

## Build sequence
1. Spikes S-1 to S-5 (below), results recorded in the ADRs.
2. Contract: extend `api/openapi.yaml`; generate types.
3. Schema migrations and the booking engine with the full integration suite.
4. Availability and venue config.
5. Auth, owners, venue creation, waitlist.
6. Owner and staff routes, blocks, export.
7. Metering, rate limits, cron, alerts.
8. Booking SPA and dashboard SPA (after `design/BRIEFING.md` and Claude Design).
9. Load simulation, timed walkthrough, evaluation report.

## §ASSUMPTIONS for `/spec-check`
- A1 A failing statement in a D1 `batch()` aborts and rolls back the whole batch, including a CHECK violation inside an upsert. Spike S-1: prove on local workerd and on staging.
- A2 Rows written per booking is about 10 including index entries. Spike S-2: measure with the D1 metadata `rows_written`. If higher, lower the hard booking quota.
- A3 Analytics Engine (100,000 points and 10,000 queries per day on free) is enough with sampling. Spike S-3.
- A4 The Rate Limiting binding is available on the free plan. UNVERIFIED. Spike S-4; fallback is a coarse per-IP counter in D1 on failures only.
- A5 The Cache API does nothing on `workers.dev` hostnames, so staging behaves differently from production (custom domain). Verify; give staging a custom domain if the difference matters to the load simulation.
- A6 Verifying a Google ID token and the whole request path fits 10 ms CPU. Spike S-5 with a measured profile.
- A7 Google OAuth with only openid, email and profile scopes can go to production without app verification. UNVERIFIED.
- A8 Turnstile free tier is sufficient for expected volume. UNVERIFIED.
- A9 Sitting length and slot interval as multiples of 30 minutes suit target venues (it excludes 15 minute grids).
- A10 Modify booking is a P2 feature; P1 offers cancel and re-book only (D-027 says cancel/modify link; modify moves to P2).
- A11 Dashboard 90 second polling is acceptable freshness for owners.
- A12 The Umami Smokehouse mock model (hours, seats, typical party sizes) can be built from public information.

## Prerequisites needing the maintainer
Google Cloud OAuth client (consent screen external, scopes `openid email profile`, redirect URIs for production and staging); Cloudflare API token and GitHub secrets for CI deploys; Turnstile site; GitHub token for alert issues; `design/BRIEFING.md` reviewed.

## §UPSKILL
Using database constraints as the concurrency primitive. Instead of locks or a serialised writer, express the invariant (`held <= cap`) as a CHECK constraint and let the engine's atomic batch reject violations. The same idea (invariants in the schema, retries made idempotent by unique keys) scales from SQLite to Postgres and removes a whole class of race bugs.
