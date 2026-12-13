# ADR-0003 Usage metering with Analytics Engine and a cron job

- **Status**: Proposed (pending spikes S-3 and S-4)
- **Context**: Fair-usage quotas must be enforced without spending D1 row writes on counters.
- **Decision**: Write sampled data points to Workers Analytics Engine from public routes. A cron trigger every 10 minutes aggregates per-venue counts and account usage, sets `venues.throttle_until` and `platform_settings.breaker_level`, and opens GitHub issues at 70, 85 and 95 percent. Per-IP limits use the Rate Limiting binding.
- **Consequences**: Per-venue quotas are approximate and lag by up to 10 minutes, which is acceptable for fair usage. Needs a Cloudflare analytics token and a GitHub token as Worker secrets.
