# Options

Each section: options, trade-offs, recommendation. Recommendations are proposals until promoted in `decisions.md`.

## §DELIVER — how a small business gets Rezzi
| Option | Owner effort | Cost to project | Notes |
|---|---|---|---|
| A. Hosted multi-tenant instance run by the project | Lowest: sign up, paste link | Hosting and email, small on free tiers | Only option that truly serves owners with no IT |
| B. Self-host only (Docker or single binary) | High for target market | None | Serves hobbyists and integrators, not owners |
| C. WordPress or Wix plugin only | Low on that platform | None | Locks to one platform; good as a later channel |
| D. Hybrid: A plus B from one codebase | Lowest for owners, optional for techies | As A | Recommended |

**Decided (D-007): hosted sign-up service; self-host remains possible.** The same codebase runs hosted and self-hosted, so the open-source claim is real and the owner path is zero-ops.

## §INTEGRATE — ways a venue adds booking to their presence
Ordered by owner effort; ship in this order.
1. **Booking link**: `https://<host>/v/<slug>`. Goes in Instagram bio, WhatsApp, Google Business Profile, QR code on the door.
2. **Embed**: one `<script>` tag rendering a web component `<rezzi-booking venue="slug">`, with an iframe fallback for builders that strip scripts. Wix, Squarespace and Webflow all accept embed blocks.
3. **REST API plus webhooks** for integrators, from a published OpenAPI contract.
4. **WordPress plugin or shortcode**: large share of small-business sites; build after the embed is proven.
5. **Calendar feed (ICS)** so staff see bookings in Google or Apple Calendar.

**Recommendation:** 1, 2, 3 and 5 in MVP; 4 right after.

## §STACK — implementation
| Option | For | Against |
|---|---|---|
| S1. TypeScript on Hono, SQLite dialect (Cloudflare Workers plus D1 hosted; Node plus libSQL or file SQLite self-hosted) | One codebase runs on free-tier edge and on a cheap box; widget and server share types; fits free-tier-first | Departs from the Go default; D1 limits to confirm (UNVERIFIED) |
| S2. Go single binary plus SQLite or Postgres | Matches default stack, trivial self-host | Hosted tier needs an always-on VM, which costs money from day one |
| S3. Go API plus React dashboard plus Postgres | Matches default stack fully | Heaviest to self-host; worst for small owners |
| S4. Existing PHP stack (for example fork OpenResto or TastyIgniter) | Fast start, hosting is everywhere | Inherits their scope and quality; weak fit for embed-first |

**Recommendation: S1**, with a thin storage interface so Postgres can be added later. Justification for leaving Go: free hosting for the core plus identical self-host path. Fallback: S2 if the project accepts paying for a small VM.
Frontend: Preact or Lit for the widget (small bundle, web component), React for the owner dashboard. Contract-first with `api/openapi.yaml` and generated types.

```mermaid
flowchart LR
    D[Diner] --> W[Widget or booking page]
    W --> API[Hono API]
    O[Owner phone or laptop] --> DASH[Dashboard]
    DASH --> API
    API --> DB[(SQLite dialect: D1 or libSQL)]
    API --> MAIL[Email provider]
    API --> HOOK[Webhooks]
    API --> ICS[ICS feed]
    I[Integrator site] --> API
```

## §AVAIL — availability model
- A. **Covers per slot** (recommended for MVP): simple, matches how small venues think, no table setup.
- B. Table-based with combining: accurate but forces setup the target user will not do.
- C. Hybrid: covers per slot plus optional table labels.

**Recommendation: A behind an `AvailabilityStrategy` interface**; add B or C only when real venues ask.

## §AUTH — owner login
Magic link by email (recommended), passkeys later. No passwords, so no reset flow or breach surface. Diners never log in; they get a tokenised cancel link.

## §NOTIFY — messages
- Email first, provider pluggable (SMTP, a free-tier transactional provider, or Cloudflare Email Service UNVERIFIED).
- SMS and WhatsApp cost money per message; leave as an optional plugin with the venue supplying credentials.
- Webhook events: `booking.created`, `booking.updated`, `booking.cancelled`.

## §LICENSE
| Option | Effect |
|---|---|
| MIT or Apache-2.0 everywhere | Maximum adoption; a commercial SaaS can take the code and close it |
| AGPL-3.0 server plus MIT widget and SDKs | Hosted forks must stay open; embeds and client libraries stay unencumbered for integrators |
| Source-available | Not open source; contradicts the brief |

**Recommendation: AGPL-3.0 server, MIT widget and client SDKs.** Needs agreement from the repo owner (`IMasuluke`).

## §SUSTAIN — who pays for the hosted free tier
Decided approach: stay inside free tiers through the fair-usage policy in `fair-usage.md`; handle venues near the limits case by case. The rest of this section applies if that stops being enough.

Free-tier infrastructure keeps early cost near zero, but email volume, abuse and support are real. Options, none requires charging for booking:
1. GitHub Sponsors and donations
2. Sponsored hosting (cloud credits, local businesses)
3. Optional paid extras that are not booking: managed setup, SMS credits at cost, custom domain
4. Self-host is always free

Any option that costs money or changes the "free" promise is the owner's decision. Capture it in `decisions.md` before acting.

## §COMPLY
POPIA (South Africa) and GDPR for diners abroad: lawful basis, minimal data, retention limit, deletion path, privacy text per venue. Each venue is the responsible party for its guests; the platform is the operator. Confirm with a lawyer before a public hosted launch. UNVERIFIED.

## §MULTI — multi-tenancy
Hosted mode needs many venues per deployment with strict tenant isolation on every query. Self-hosted mode is the same code with one or more venues. Design for tenancy from the first migration.
