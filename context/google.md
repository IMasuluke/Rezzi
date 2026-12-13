# Google integration

Secondary offering. Nothing here blocks the MVP.

## Two different things called "Google Maps integration"
1. **Discovery**: the venue shows a Reserve or Book button on its Google Maps and Search listing.
2. **Maps features inside Rezzi**: address autocomplete, map embed, directions link on the booking page.

## Discovery options
| Tier | What | Effort | Fit |
|---|---|---|---|
| G0 | Venue pastes its Rezzi booking link into its Google Business Profile as the booking or reservation URL. Document it step by step. UNVERIFIED current UI; confirm. | Owner, 5 minutes | Works today with zero partnership; recommended first step |
| G1 | `schema.org` JSON-LD on the hosted booking page (`Restaurant` with `ReserveAction`) so search engines understand the page | Dev, small | Cheap, helps SEO |
| G2 | Reserve with Google end-to-end integration | Large | See below; probably not for an open-source project at launch |

### Reserve with Google (E2E) reality check
From Google's published requirements: the partner needs a direct contractual relationship with its merchants, a merchant list that matches Google Maps locations, real-time availability served in under one second, a landing page that opens with party size and time preselected, and partner approval via an interest form. Non-compliance can suspend the integration. Sources: [overview](https://developers.google.com/actions-center/verticals/reservations/e2e/overview), [integration policies](https://developers.google.com/actions-center/verticals/reservations/e2e/policies/integration-policies), [partner page](https://www.google.com/maps/reserve/partners). Current 2026 terms were not found; verify before committing.

Implication: a self-hosted instance cannot be a partner on its own. Only a central operator with merchant contracts could. If the hosted instance reaches scale, apply as a single partner and onboard hosted venues under it. Park this until traction.

## Maps features inside Rezzi
- Address autocomplete, geocoding and map embed need a Google Maps Platform key, which is billed per use. A shared key on a free hosted service is a money-cost risk.
- Options: bring-your-own-key per deployment, free alternatives (OpenStreetMap tiles, Nominatim or Photon geocoding, a plain "Open in Google Maps" deep link), or a restricted shared key with quota alerts.
- **Recommendation:** MVP uses a plain Google Maps deep link and a venue-entered address with no paid API. Add pluggable geocoding later with OSM as the default and Google as an opt-in.

## Questions to resolve
See `decisions.md` entries D-012 and D-013.
