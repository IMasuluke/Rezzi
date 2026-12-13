# ADR-0001 Atomic capacity with a CHECK-constrained seat_load table

- **Status**: Proposed (pending spike S-1)
- **Context**: Two diners must never both get the last seats. D1 has no interactive transactions, but `batch()` is atomic. A Durable Object serialiser would add a second metered product to the free tier.
- **Decision**: Hold seats in `seat_load(venue_id, bucket, held, cap)` with `CHECK (held >= 0 AND held <= cap)`. A booking is one `batch()` of booking insert, per-bucket upserts that add to `held`, guest upsert and event insert. Any violation aborts the whole batch. Idempotency uses `UNIQUE (venue_id, idempotency_key)` inside the same batch.
- **Consequences**: Correctness lives in the schema, no extra infrastructure. Cap changes must rewrite `cap` on future rows. About 10 rows written per booking. Falls back to a Durable Object per venue if S-1 or the 1,000-parallel gate fails.
