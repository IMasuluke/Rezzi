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
Auto-confirm is the default so a small venue gets value with no daily admin.

## Availability rules (default strategy: covers per slot)
- A slot is bookable if it is inside a service period, not in a closure, past the lead time, before the cutoff, and `booked covers + party size <= slot capacity`.
- Capacity can be set per service period and overridden per slot.
- Party size above the maximum is rejected with a message to phone the venue.
- All times are stored in UTC plus the venue's IANA timezone; slot generation uses venue-local time, including across DST changes.
- Booking creation must be atomic against capacity: one transaction or one serialised writer per venue. Concurrent requests for the last seats must never both succeed.
- Booking create is idempotent via a client-supplied key so a retry does not double book.
- Availability is exposed behind an `AvailabilityStrategy` interface so a table-based strategy can be added later without touching the API.

## Guest data
- Required: name and one of phone or email. Optional: notes, dietary flags.
- Cancel and modify links use an unguessable token, not an account.
- Retention: delete or anonymise guest PII after a venue-configurable period (default 12 months after the last booking). Honour deletion requests.

## Abuse and reliability
- Rate-limit the public booking endpoint per IP and per venue.
- Bot protection on the booking form (Cloudflare Turnstile is free; keep it replaceable for self-hosters).
- Reminder messages reduce no-shows; keep them optional per venue. SMS costs money, so email first.
