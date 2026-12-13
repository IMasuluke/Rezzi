# Google integration

Research dated 2026-12-13 from Google's own documentation; items marked UNVERIFIED were not confirmed on a Google page. Re-check before building, Google changes these programs.

## What "booking on a Google listing" can mean
Three different mechanisms exist. They differ in who must approve us, how much we build, and whether the diner stays inside Google.

| | R1 Booking link | R2 Business Link partner | R3 Reserve with Google end-to-end |
|---|---|---|---|
| What the diner sees | "Make a reservation" / Booking button on the Business Profile that opens our booking page | Same kind of button, supplied automatically by an approved partner | Book a slot inside Google Search and Maps, Google holds the session |
| Approval needed | None for a manual link; Business Profile API access for automation | Google partner approval (interest form) | Google partner approval plus contracts with merchants |
| What we build | A link, or an API call that creates the link | Merchants, Services, Availability feeds uploaded by SFTP | Availability feed plus booking server endpoints, real-time (under 1 second) |
| Effort stated by Google | Minutes manually | 4 to 8 weeks with dedicated engineers | Third-party sources say 12 to 16 weeks, two engineers minimum |
| Merchant effort | Add one link (or just consent in our portal) | Nothing once matched | Nothing once matched |
| Fits "minimum configuration" | Yes, with API automation | Yes | Yes, best experience |

## R1 Booking link on the Business Profile
- A profile can hold action links for booking, food ordering and delivery. The owner adds one in Search (Booking, then Add link) or Maps (Edit profile, then the transaction type). Up to 10 links per category, one can be marked preferred. [Google help](https://support.google.com/business/answer/6218037)
- Partner-supplied links can also appear automatically and the owner can hide a provider with a toggle; links the owner added stay editable. Same page.
- The page does not list disallowed URLs. Third-party guides say social media, messaging, app stores and link shorteners are rejected. UNVERIFIED.
- Place Action policy (Business Link section): the link must go directly to the page where the user completes the action, must not require a phone call or another site, must not force sign-in or account creation first, and must not send user PII to Google without consent. Violations can lead to removal of links. Our no-account booking page fits. [policies](https://developers.google.com/actions-center/verticals/reservations/bl/policies/integration-policies)

### Automating R1: Business Profile Place Actions API
- The Place Actions API can `create`, `patch`, `list`, `get` and `delete` a `PlaceActionLink` on a location. `DINING_RESERVATION` is a current action type. Only one link is allowed per unique (uri, type, location). No deprecation notices; latest change 2026-11-19 added `isDisabled` for third-party links. [reference](https://developers.google.com/my-business/reference/placeactions/rest/v1/locations.placeActionLinks), [change log](https://developers.google.com/my-business/content/placeactions/change-log)
- `providerType` is read-only: `MERCHANT` ("a merchant, or an agency on behalf of a merchant") or `AGGREGATOR_3P` (Reserve with Google partner). Which one our links receive is not documented. A merchant can disable an `AGGREGATOR_3P` link but not a `MERCHANT` one.
- Access is gated. OAuth scope is `https://www.googleapis.com/auth/business.manage`. The Business Profile APIs are hidden in the Cloud console until the project is approved through the "Application for Basic API Access" form; quota 0 queries per minute means not approved, 300 means approved. The applicant must manage a Business Profile that is verified and active for 60+ days, with a website on the profile, using an email that owns or manages it (it may belong to one of the clients they manage). [prerequisites](https://developers.google.com/my-business/content/prereqs), [basic setup](https://developers.google.com/my-business/content/basic-setup)
- Whether our app may create a link on any merchant's profile after that merchant consents with Google sign-in is implied by the OAuth model but not stated outright. Confirm with Google during the access application.
- `business.manage` is probably a sensitive scope that needs Google OAuth app verification (domain ownership, privacy policy, scope justification). UNVERIFIED.
- Location data (name, address, phone, regular hours) can be read through the Business Information API with the same scope to prefill setup. UNVERIFIED for our use; check the API pages during the access application.

## R2 Business Link integration (partner)
- Displays a deep link to the restaurant's availability from the Business Profile on Maps and Search. Partners upload Merchants, Services, Availability and Generic feeds to Google SFTP servers after Google approves them; sandbox then production environments; progress tracked in the Actions Center. Merchant must have a physical address matchable to the Maps database. Google may include or exclude merchants. [overview](https://developers.google.com/actions-center/verticals/reservations/bl/overview)
- Not stated on the pages read: contract requirement, minimum merchants, supported countries, feed formats, health thresholds.

## R3 Reserve with Google end-to-end
- Requires a direct contractual relationship with each merchant, a merchant list matching Google Maps locations, standard service definitions, real-time availability answered in under 1 second, a landing page for linkouts, partner interest form approval, sandbox and production review, and ongoing health checks (take-down on failure). [overview](https://developers.google.com/actions-center/verticals/reservations/e2e/overview), [policies](https://developers.google.com/actions-center/verticals/reservations/e2e/policies/integration-policies), [partners](https://www.google.com/maps/reserve/partners)
- Google matches partner merchants to Maps listings by name, phone, URL and location. Third-party source, UNVERIFIED.
- Reserve with Google bookings in South Africa have been available since 2021 through at least one local incumbent. The incumbent auto-links a merchant when its Business Profile is in a reservation-eligible category and online reservations are active, limits Google bookings to 30 days ahead, and does not pass payments or custom questions through. This is how an established partner achieves "it just works": partner approval first, merchants get it automatically.

## Maps features inside Rezzi (separate from the above)
Address autocomplete, geocoding and map embed need a billed Google Maps Platform key. Use a plain "Open in Google Maps" link in early phases. Pluggable geocoding with OpenStreetMap as the default later (D-013).

## Implications for the product (proposed, see D-048 to D-051)
1. R1 with API automation is the right first target: no partner contract, matches "minimum configuration", reuses Google sign-in (D-010).
2. Ask for the Business Profile scope separately, after basic sign-in (incremental authorisation), so owners can use Rezzi and paste the link manually even before Google approves our API access.
3. Long-lead items to start now: Business Profile API access application, OAuth app verification, live privacy policy and terms pages, a verified Business Profile with a website that has been active for 60+ days to apply with.
4. The link URL lives on our hostname forever on merchants' profiles; a domain change means patching every link. Settle the domain before connecting real merchants (D-015).
5. R2 or R3 become a deliberate later track once THELOWLYDEV (Pty) Ltd (D-034) can sign merchant agreements and there is traction. Rezzi would apply as one partner for all hosted venues.
