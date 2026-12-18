# HEZLEE Store — upgraded e-commerce foundation

Next.js 14 storefront with Supabase authentication/database integration scaffolding and Razorpay server-side payment-order/signature-verification endpoints.

## Added in this upgrade

- Supabase SSR browser/server clients and auth callback route.
- Customer login UI for email OTP, phone OTP, Google OAuth and Apple OAuth, plus email/password sign-in (for the admin account).
- Admin dashboard UI with product CRUD, image upload to the `product-images` Storage bucket, stock/max-quantity fields, order list, order status and tracking ID updates.
- Admin API routes enforce a database-backed `profiles.role = 'admin'` check server-side.
- Order tracking page that requires the signed-in owner account.
- Razorpay order creation and signature verification endpoints. Payment is not enabled until the checkout order-creation flow, merchant credentials, webhook and end-to-end tests are configured.
- Updated Supabase SQL baseline with row-level security and storage policies.

## Required setup before deployment

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and server-only `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `SUPABASE_SETUP.sql` in Supabase SQL Editor. Review it against any existing production schema before applying.
4. In Supabase Authentication, enable Email OTP and Phone/SMS OTP. Configure an SMS provider for phone OTP.
5. Add Google and Apple OAuth credentials in Supabase Authentication > Providers. Configure redirect URLs for local and production domains.
6. Create the first admin account using Supabase Auth, then promote its user ID/email manually in SQL:
   `update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR_ADMIN_EMAIL');`
   Do not make a public admin-signup route. Never share your admin password.
7. Configure Razorpay test credentials in server environment variables. Set `NEXT_PUBLIC_RAZORPAY_KEY_ID` to the matching public key ID. Configure webhook secret and verify webhook events before accepting payments.
8. Set production site URL and Supabase Auth redirect allow-list. Deploy to HTTPS only.

## Important current limitations — do not accept live orders yet

- Existing checkout is still the original WhatsApp enquiry flow; it has not yet been replaced with a server-validated database order-creation and Razorpay checkout flow.
- Existing catalogue pages still read the original local `lib/products.ts` list. The admin product database is not yet the source of truth for the public storefront.
- Customer order history will only show records that are created in Supabase and linked to the authenticated `user_id`. Existing WhatsApp-only orders are not automatically imported.
- Razorpay endpoints require a persisted, authenticated order with a server-calculated total. Do not accept a client-supplied amount. The full checkout, webhook reconciliation, stock reservation/decrement, refunds and idempotency still need implementation and testing.
- Admin order update API is role protected. The customer order-tracking page is account-scoped.
- OTP delivery, OAuth and payments cannot work until the external provider credentials/settings are configured.
- The phone number +91 99464 29595 is currently the WhatsApp contact number. A phone number alone does not configure a Razorpay merchant account or settlement bank account.

## Security notes

- Never commit `.env.local`, service-role keys, Razorpay secrets or OAuth client secrets.
- Use Razorpay test mode first. Verify payment signatures server-side and configure webhooks as the authoritative payment status reconciliation channel.
- Apply rate limits/WAF rules to authentication, OTP, checkout and tracking endpoints before production.
- Test RLS using separate anonymous, customer and admin accounts. Never rely on hiding the `/admin` link or client-side checks.
- Configure backups, audit logging, privacy/returns/shipping policies and incident alerts.

## Run locally

Node.js 20 LTS or later:
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.


## HEZLEE email + password + OTP login

The customer login flow is now `/login` and registration is `/register`. Checkout and `/account` are protected by middleware and redirect unauthenticated visitors to `/login`. The password is verified by Supabase on the server; a short-lived encrypted, HttpOnly challenge cookie holds the pending Supabase session until the email OTP is verified.

Add these values to `.env.local` (do not commit that file):

```env
RESEND_API_KEY=re_your_resend_api_key
AUTH_EMAIL_FROM=HEZLEE <auth@your-verified-domain.com>
AUTH_CHALLENGE_SECRET=use-a-random-secret-at-least-32-characters-long
```

Create a Resend account, verify the sending domain, and use the exact sender address you verified. Generate a long random `AUTH_CHALLENGE_SECRET` (at least 32 characters). Restart `npm run dev` after editing `.env.local`.

In Supabase Auth settings, turn off the built-in email-confirmation requirement if you want this custom email OTP to be the account-verification step; otherwise Supabase may prevent the first password sign-in until its own confirmation link is clicked. Keep password strength requirements enabled. Configure production HTTPS, a rate limiter for `/api/auth/start`, and monitoring before launch. Test sign-in, wrong/expired OTP, sign-out, and direct `/checkout` access before accepting real orders.
