# HEZLEE security review — 17 December 2026

This is a source-code review, not a penetration test or production security certification.

## Findings in the original uploaded project

1. **Admin route was only a placeholder.** There was no login, authorization or server-side admin role check. An admin page alone is not access control.
2. **No real customer authentication or account ownership.** Account page was a placeholder and there was no secure order history.
3. **Checkout was browser-only.** The cart and last-order information were stored in localStorage; a customer can edit browser storage. There was no server-side price/stock validation or durable order record.
4. **No payment processing.** The checkout generated a WhatsApp message and explicitly did not collect payment.
5. **No order tracking backend.** There was no persistent tracking identifier or order-status history.
6. **No production security policies.** The SQL file enabled RLS but deliberately left public catalogue/admin policies incomplete.

## Mitigations added in this upgrade

- Admin APIs call `requireAdmin()` and check the authenticated user's `profiles.role` on the server.
- Customer order reads are intended to be scoped by `auth.uid()`.
- SQL policies distinguish public published catalogue reads, customer-owned records and admin operations.
- Service-role use is isolated in a server-only module and is not referenced from client components.
- Razorpay order creation calculates the amount from a stored order record, not a client-submitted amount.
- Razorpay payment signature is checked server-side using constant-time comparison.
- Product image upload UI restricts file extensions and size; Storage policies restrict writes to admins.
- Order tracking lookup requires an authenticated account and checks `user_id`.

## Remaining blockers before production

- Public catalogue still reads static TypeScript product data; admin changes do not yet drive the live storefront.
- Checkout still uses WhatsApp. It does not create a Supabase order or launch Razorpay.
- Payment webhook verification/reconciliation, idempotency, refunds and stock reservation are not implemented.
- Add rate limiting/bot protection for OTP and checkout. Configure provider-side OTP limits.
- Add server-side validation for every checkout field, price, quantity, stock and delivery fee in the eventual order-creation endpoint.
- Review origin/CSRF protections, security headers, CSP, dependency advisories, logging and backups before launch.
- Run end-to-end tests against a non-production Supabase project with anonymous, customer and admin test accounts.
- Configure Supabase OAuth providers, SMS provider, Razorpay account and HTTPS deployment.

**Do not accept live customer payments or publish this as a completed production store yet.** A source review cannot guarantee that every attack or vulnerability has been found.
