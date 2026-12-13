# Market

## The gap
Paid reservation platforms solve online booking for restaurants but charge a monthly fee, often a setup fee, and often need a technical integrator to wire the booking button into the venue's website. Small venues with no IT person stay on phone calls and WhatsApp. Rezzi targets that gap: the booking concept is solved, the price and the integration effort are not.

## Free competitors (researched 2026-12-13, vendor claims, UNVERIFIED until checked on each pricing page)
| Product | Free offer | Notes |
|---|---|---|
| South African incumbent, free "requests" product | Free online booking widget for website, Facebook page and Google listing | Request-based, not instant: each request triggers SMS and email to the restaurant for staff to answer. Paid tiers add instant bookings and Google booking. [press release](https://pressportal.co.za/leisure-and-entertainment/story/free-online-reservation-system-launched-for-sa-restaurants.html) |
| Eat App | Free plan, up to about 100 covers a month with table management, widget, guest database | Roundup claim. [resos roundup](https://resos.com/5-best-free-reservation-systems-for-restaurants/) |
| GloriaFood | Unlimited online reservations with a website widget | One comparison says the free offer runs until 2027-04-30. Verify. [GloriaFood](https://www.gloriafood.com/free-table-reservation-system-for-restaurants) |
| TableAgent | No monthly or per-reservation fee, booking links and widgets | SMS and payments are paid extras. [TableAgent](https://tableagent.com/reservation-system/) |
| SitReserve | "Free forever", unlimited reservations, widget, email notifications | [SitReserve](https://sitreserve.com/) |
| ResOS | Free tier reported with a monthly booking cap (25 per month in one source) | Sources disagree. |
| Brisk Table Booking | Listed free version and trial in South Africa | [Capterra](https://www.capterra.co.za/software/1013167/brisk-table-booking-system) |
| Booking features inside website builders (Wix, Square) | Included with the builder plan | Both document a Reserve with Google connection. [BrightLocal](https://brightlocal.com/learn/google-business-profile-bookings-and-appointments/) |
| Manual Google Business Profile booking link | Free, owner pastes any URL | The baseline Rezzi automates. |

Free tiers are almost always a funnel to paid SMS, payments, ordering commission or table-management upgrades, and many cap covers or use request-only flows. Few are open source, none targets a Google-listing-first, near-zero-configuration setup.

## Open-source and self-hosted landscape
No mature, widely used restaurant-specific self-hosted reservation system was found. UNVERIFIED, one search only.
| Project | Notes |
|---|---|
| OpenResto | MIT, Docker, very small community; closest in intent |
| TastyIgniter | Open source ordering plus reservations; broader than we want |
| KitchenAsty | MIT, TypeScript monorepo, ordering, reservations and management; new (2026) |
| Easy!Appointments | General appointment scheduler, PHP/MySQL, Google Calendar sync; not restaurant-shaped |

Source: [AlternativeTo OpenResto](https://alternativeto.net/software/openresto/about/), [selfhostyourself](https://selfhostyourself.com/alternative-to/yelp-reservations)

## Commercial references
OpenTable, ResDiary (about AUD 115-220 per month, UNVERIFIED), Resy, Tablein, SevenRooms, Hostme. Use them as feature references, not targets.

## Positioning
Free products already exist, so being free is not the differentiator. Rezzi's edge is: open source and self-hostable, instant confirmation instead of request-only, no cover cap or upsell funnel, one-step setup that puts the reservation button on the venue's Google listing, South Africa first, and export of all data at any time. The Cal.com-for-restaurants angle.

## Risks and notes
- Naming: a product called "Make a Rezzy" exists in the same category. Check trademark and search collision for "Rezzi" before public launch (D-015).
- Discovery: Rezzi starts with zero diner demand and no marketplace, so Google visibility (see `google.md`) matters more than a listing network.
- Sustainability of a free hosted service is bounded by the fair-usage policy (`fair-usage.md`).
