# Product

## One-liner
Rezzi is a free, open-source reservation widget and dashboard that a small restaurant can switch on in minutes, with no developer and no monthly bill.

## Problem
Small venues (cafes, bistros, wine farms, pubs, guesthouse restaurants) take bookings by phone, WhatsApp and Instagram DMs. That loses bookings after hours and burns staff time. Paid reservation platforms solve this but cost a monthly fee, and often a setup fee or a technical integrator to wire into the venue's site. Owners with no IT person stay on WhatsApp.

## Market and region
South Africa first (D-018): SAST, ZAR, POPIA, local phone formats, local venue types. Pilot candidate: a venue in Hartbeespoort (D-019, unconfirmed).

## Target users
| Persona | Needs |
|---|---|
| Owner-operator (5-30 tables, no IT) | Set up in under 15 minutes, never touch a server, see tomorrow's bookings on a phone |
| Front-of-house staff | Glance at a list, confirm, cancel, add a phone booking |
| Diner | Pick date, time and party size, get a confirmation, cancel with one link, no account |
| Light integrator (freelance web designer) | Paste an embed code or call a small API for a client site |

## Core value
Make a reservation at a restaurant. Everything else is secondary.

## Principles
1. Free core, forever. No feature paywall on booking.
2. Zero-ops for the owner. Hosted option is the default path; self-hosting is for those who want it.
3. Integratable. Link, embed, API and webhooks, in that order of effort.
4. Small and boring. Few concepts, few settings, sane defaults.
5. No lock-in. Owner can export all bookings and guests as CSV at any time.
6. Privacy by default. Collect only what a booking needs.
7. Fair usage. Quotas and rate limits keep the free hosted service sustainable; see `fair-usage.md`.
8. Works on cheap phones and slow networks. Accessible (keyboard, screen reader, contrast).

## MVP scope (in)
- Venue profile: name, address, timezone, contact, booking policy text
- Opening hours with service periods (lunch, dinner), closed days and one-off closures
- Capacity model: covers per time slot, max party size, slot length, lead time, cutoff
- Public booking page (hosted, shareable link) and embeddable widget
- Diner booking: date, party size, time, name, phone or email, notes; confirmation message; cancel and modify link
- Owner dashboard: day list, confirm, cancel, mark seated or no-show, add manual booking, block a slot
- Notifications: email to diner and owner at minimum
- Magic-link owner login (no passwords)
- REST API with OpenAPI contract, webhooks for booking events
- CSV export

## Out of scope (needs a decision entry first)
- POS, ordering, menus, loyalty, marketing or CRM tooling
- Payments, deposits, card holds
- Floor plans, table-turn optimisation, table combining (later, behind an availability-strategy interface)
- Waitlist
- A diner-facing marketplace or discovery app
- Native mobile apps

## Success signals
- A non-technical owner goes from sign-up to a live booking link in under 15 minutes without help
- Embed works on Wix, Squarespace, WordPress and plain HTML with one paste
- No double bookings under concurrent requests
- Venues that run it for 30 days keep running it
