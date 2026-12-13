# Domain

## Glossary
- **Venue**: a restaurant or similar business taking bookings. One owner account can have several.
- **Service period**: a named block of bookable time (Lunch 12:00-15:00).
- **Slot**: a bookable start time inside a service period (every 15 or 30 minutes).
- **Covers**: number of seats, equal to party size.
- **Booking**: a diner's reservation for a party size at a slot.
- **Guest**: a diner's contact record, stored per venue.
- **Closure**: a date or range with no bookings.
- **Block**: a staff-created hold that removes capacity from a slot.

## Entities
```mermaid
erDiagram
    OWNER ||--o{ VENUE : manages
    VENUE ||--o{ SERVICE_PERIOD : defines
    VENUE ||--o{ CLOSURE : has
    VENUE ||--o{ BLOCK : has
    VENUE ||--o{ BOOKING : receives
    VENUE ||--o{ GUEST : knows
    GUEST ||--o{ BOOKING : makes
    VENUE ||--o{ WEBHOOK : notifies
    BOOKING ||--o{ BOOKING_EVENT : logs
```

## Booking lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending: diner submits (manual-confirm venues)
    [*] --> Confirmed: diner submits (auto-confirm venues)
    Pending --> Confirmed: owner confirms
    Pending --> Declined: owner declines
    Confirmed --> CancelledByGuest
    Confirmed --> CancelledByVenue
    Confirmed --> Seated
    Confirmed --> NoShow
    Seated --> Completed
```
Auto-confirm is the default (D-033) so a small venue gets value with no daily admin; the Pending path is a later per-venue option.

## Availability rules (default strategy: seat cap plus sitting length, D-009)
- The venue sets total seats and a sitting length (default 90 minutes). A booking at 19:00 for 4 holds 4 seats from 19:00 to 20:30, so it counts against the 19:00 and 19:30 slots and, on a 30 minute grid, the slot starting at 20:00.
- A slot start is bookable if it is inside a service period, not in a closure, past the lead time, before the cutoff, and every grid step the sitting would cover still has `held seats + party size <= seat cap`.
- Seat cap can be overridden per service period and per date.
- New-venue defaults (D-037): sitting 90 min, slots every 30 min, lead time 2 h, cutoff 1 h, horizon 60 days, free cancellation until 2 h before, max party 8.
- Party size above the maximum is rejected with a message to phone the venue.
- All times are stored in UTC plus the venue's IANA timezone; slot generation uses venue-local time, including across DST changes.
- Booking creation must be atomic against capacity: one transaction or one serialised writer per venue. Concurrent requests for the last seats must never both succeed.
- Booking create is idempotent via a client-supplied key so a retry does not double book.
- Availability is exposed behind an `AvailabilityStrategy` interface so a table-based strategy can be added later without touching the API.

## Guest data
- Required: name and phone (SA format validated). Optional: email, notes, dietary flags (D-028).
- Guest records belong to one venue only; no cross-venue sharing or scoring (D-041).
- Cancel and modify links use an unguessable token, not an account.
- Retention: delete or anonymise guest PII after a venue-configurable period (default 12 months after the last booking). Honour deletion requests.

## Abuse and reliability
- Rate-limit the public booking endpoint per IP and per venue.
- Bot protection on the booking form (Cloudflare Turnstile is free; keep it replaceable for self-hosters).
- Reminder messages reduce no-shows; email only, in the Notify phase (D-021). SMS costs money and is out.
- Owner sign-in is Google OAuth; staff use a shared venue PIN view with attempt limits (D-010, D-029).
