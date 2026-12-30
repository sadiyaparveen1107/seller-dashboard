# Bazaaro user storefront

The storefront uses the seven Stitch screens with a Vite frontend, an Express API, Supabase Auth/Postgres, and Razorpay Checkout. Catalog preview and guest cart browsing work before credentials are configured; accounts, server-backed carts, stock reservation, and payments need the integrations below.

## Local setup

1. Install Node.js 20.19+ or 22.12+, then run `npm install`.
2. Create a Supabase project. In its SQL Editor, run [`supabase/migrations/20261230100000_storefront.sql`](./supabase/migrations/20261230100000_storefront.sql). It creates the tables, row-level policies, stock/order RPCs, and eight sample products with local images.
3. Copy `.env.example` to `.env`. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the server. Set the same project URL and public anon key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for browser authentication. The service-role key must remain server-only.
4. In Supabase Auth, enable the Google provider with a Google OAuth client ID and secret. Add `http://localhost:5173/screens/auth-login/SignIn.html` to Supabase's allowed redirect URLs and configure the Google OAuth callback URL shown by Supabase in your Google Cloud OAuth client. Add the matching production sign-in URL before deploying.
5. Put Razorpay **test** credentials in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`; set `RAZORPAY_WEBHOOK_SECRET` to the webhook secret configured in Razorpay. Configure a webhook for `payment.captured` and `payment.failed` at `https://<your-api-host>/api/payments/razorpay/webhook`.
6. Start both frontend and API with `npm run dev`, then open `http://localhost:5173`.

Google and email/password sign-ins use the same Supabase Auth project. New accounts are sent through a short onboarding step to confirm their name before continuing to the requested page. Existing profiles are marked as already onboarded by the migration; new profiles are completed through the authenticated `/api/me` endpoint.

The demo catalog uses USD to match the supplied designs. A Razorpay account must have international USD payments enabled for these prices; otherwise change the product seed prices/currency and `PAYMENT_CURRENCY` to a currency enabled for that account before testing. Shipping defaults to $5.99 below $35 and tax defaults to 0 basis points. Configure jurisdiction-appropriate tax calculation before accepting live orders.

## Checks

- `npm test` runs backend validation and payment-signature tests.
- `npm run build` builds the storefront pages and local product images.
- `GET /api/health` reports whether Supabase and Razorpay settings are present; it never returns secret values.

Use test credentials and a reachable HTTPS API for Razorpay webhooks. Never put Supabase service-role or Razorpay secret keys in a `VITE_` variable, source file, or browser request.
