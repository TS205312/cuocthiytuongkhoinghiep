# CHẠM VIỆT

Mobile-first cultural travel and local commerce PWA built with Next.js, TypeScript, Leaflet/OpenStreetMap and Supabase.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3002`.

## Supabase setup

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the server-only `SUPABASE_SERVICE_ROLE_KEY`.
3. Apply migrations `0001_platform.sql` through `0005_persistent_carts.sql` in order, then apply `supabase/seed.sql`.
4. Configure Supabase Auth email confirmation and redirect URLs. Create a public Storage bucket named `product-media` (or configure `SUPABASE_PRODUCT_MEDIA_BUCKET`) for seller product images.
5. Make a user an admin only through a trusted project administrator workflow. Never expose role assignment to the client.

The marketplace catalog reads published products and verified stores from Supabase. Sellers can register a business, submit their store and products for review, manage catalog/inventory and fulfill paid orders. Admin reviews businesses, stores and products. Customers can check orders and cancel a pending payment; cancellation releases reserved inventory.

## VNPay sandbox

Set `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_PAYMENT_URL` and `NEXT_PUBLIC_APP_URL`. Configure the merchant IPN callback to `https://<public-host>/api/payments/vnpay/ipn`. VNPay return URLs display a provisional result only; an HMAC-SHA512 verified IPN updates payment/order state. Orders reserve inventory for 20 minutes. Callback processing verifies signature, amount, expiry and duplicate notifications.

The sandbox callback requires a publicly reachable HTTPS deployment or tunnel. Localhost alone cannot receive an external VNPay IPN. Never use sandbox credentials in production or claim a payment is complete based only on the browser return URL.

Actual Supabase persistence and an end-to-end VNPay sandbox transaction require your project keys, merchant credentials, database migrations and a reachable IPN URL. With no `.env.local`, the application fails closed and does not create orders.

## Validation

`npm test` runs unit tests and PGlite PostgreSQL migration/RLS/order tests. It does not connect to a live Supabase project or VNPay account. `npm run test:e2e`, `npm run typecheck`, `npm run lint` and `npm run build` are also available.
