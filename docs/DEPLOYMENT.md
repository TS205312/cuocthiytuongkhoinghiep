# Production deployment checklist

## Vercel and Supabase

1. Create a Supabase project and a Vercel project connected to this repository.
2. Apply migrations `0001_platform.sql` through `0005_persistent_carts.sql`, then `supabase/seed.sql`.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, `VNPAY_TMN_CODE`, and `VNPAY_HASH_SECRET` in Vercel for the intended environment. Keep the service role and VNPay secrets server-only. Set `VNPAY_PAYMENT_URL` to the sandbox URL until production credentials are issued.
4. Add the production HTTPS URL and `/auth/callback` to Supabase Auth Site URL and redirect allowlist. Configure email confirmation and recovery email templates.
5. Create the first admin using a trusted operator action in the Supabase SQL editor or a controlled backend process. Never ship an endpoint that lets a user grant themselves roles.
6. Deploy a preview and confirm public pages, authentication, RLS, recovery callback, geolocation permission, QR URLs, map tile attribution, and CSP.
7. Apply production branch protection and require typecheck, lint, unit tests, and build to pass.

## Operations and backups

- Enable the Supabase backup/PITR option that matches the production recovery objective. Separately run encrypted `pg_dump` backups on a scheduled runner and store them outside the database project with a documented retention period.
- Perform a restore drill before launch and periodically afterward. Back up Storage object metadata and media files separately.
- Keep secrets in Vercel/Supabase secret stores. Rotate credentials after staff access changes.
- Monitor auth failures, API errors, database capacity, and provider callbacks. Do not collect precise user location into analytics.
- Before publishing event dates, ticket prices, store identities, or product prices, assign a reviewer and retain the source and review time in the content workflow.

## Integrations and remaining work

- Map tiles are served by OpenStreetMap tile hosts under their usage policy. For substantial traffic, choose a contracted tile provider and configure attribution and CSP.
- VNPay sandbox is implemented with signed checkout URLs and signed IPN processing. It still requires merchant credentials and a public HTTPS callback at `/api/payments/vnpay/ipn`. Reconciliation and refunds are not implemented.
- Checkout, seller registration, catalog, orders and moderation fail closed until a Supabase project is configured and the migrations are applied.
- Product media upload, shipping rates, discount use, and production payment operations remain to be configured or implemented.
- Supabase Auth is disabled until the project URL and publishable key are configured.
