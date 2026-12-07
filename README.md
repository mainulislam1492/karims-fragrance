# Karim's Fragrance

Next.js 15 (App Router) + Tailwind + Supabase (`@supabase/supabase-js`, `@supabase/ssr`, no ORM). bKash and Cash on Delivery. One seeded admin.

## Setup
1. `npm install`
2. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill it in (Supabase URL, anon key, service role key, bKash sandbox credentials).
4. Create the admin: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then `npm run seed:admin`.
5. Supabase dashboard, Authentication:
   - URL configuration: Site URL = `NEXT_PUBLIC_SITE_URL`; add `<site>/auth/callback` to Redirect URLs.
   - Providers: enable Email (confirm email on) and Google.
6. `npm run dev`, then open http://localhost:3000. The admin signs in at /login with email and password and sees "Dashboard".
7. Schedule `GET /api/cron/expire-orders` every ~10 minutes with header `Authorization: Bearer $CRON_SECRET` (stale unpaid bKash orders cancel after 30 minutes; the app also cancels them lazily when orders are viewed).

## How the spec maps to the code
- Roles: visitor / customer / admin. Admin is never self-registered (`handle_new_user` always makes customers). Dashboard requires role `admin` and an email/password session.
- Ownership: every customer query filters by `session.user.id` and Postgres RLS enforces it again.
- Variants: `product_variants` (size, price, stock). Cart, direct buy, orders and invoices are variant-aware.
- bKash: order created Pending, payment session started, then `/api/bkash/callback` re-verifies with bKash (execute/query), checks amount, currency and invoice number, and calls the idempotent `mark_order_paid` (stock deducted there). Failure or cancel leaves the order Pending with Pay Again.
- COD: order created Confirmed (COD, unpaid), stock reserved, invoice available, record stored in `cod_records`.
- Caps: 50 products and 15 categories enforced by database triggers.
- Rendering: SSR pages for catalog, product and About; client components for variant picker, cart, favorites, filters, theme toggle, checkout and admin forms.
- Uploads: JPG/PNG/WebP, size limits, and magic-byte check, via the service role after an admin check.

## Notes
- Passwords are hashed (bcrypt) by Supabase Auth, so `bcryptjs` is not used.
- Rate limiting is in memory per server instance. For multi-instance hosting swap `src/lib/rate-limit.ts` for Upstash or similar.
- Add shadcn/ui components with `npx shadcn@latest add <component>` (`components.json` is included); the UI currently uses small Tailwind component classes in `globals.css`.
