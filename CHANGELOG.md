# Changelog

## 0.1.0 — 2026-11-30

- Replaced the static mockup with a Next.js App Router application and responsive PWA shell.
- Added multi-language interface, opt-in geolocation, OpenStreetMap discovery, saved places, itinerary, public place QR links, events and local product/cart browsing.
- Added Supabase Auth route handlers and a PostgreSQL migration with RLS policies.
- Added password recovery, role-aware portal entry points, checkout adapter contract, and operations schema for coupons, event booths, registrations, QR claims, subscriptions, invoices, ad metrics, and support tickets.
- Added Vitest unit tests and Playwright user-journey tests.
- Checkout fails closed because no verified payment provider is configured.
- Fixed home search state, isolated discovery and marketplace filters, added verified-coordinate radius filtering, and exposed removable saved itineraries.
- Hardened local storage validation, recovery redirects, role-gated screens, public Supabase RLS policies, content security policy, and service worker cache ownership.
- Added PostgreSQL migration/seed/RLS integration tests with PGlite and documented the remaining live-service/product gaps in `docs/AUDIT-2026-11-30.md`.
