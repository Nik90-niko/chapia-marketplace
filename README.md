# CHAPIA Marketplace

**Buy. Sell. Deliver.** A mobile-first marketplace built with HTML, CSS, JavaScript, and Supabase.

## Current stage

This first stage includes the marketplace homepage, product search and category filters, Supabase email/password authentication, customer/seller account registration, a seller dashboard, and a database schema with Row Level Security. The catalog displays sample products until Supabase is configured.

The KSh 500 seller listing fee is one-time and grants unlimited listings. Seller payment status is deliberately not writable from the browser; a trusted server-side payment verifier must activate `sellers.listing_fee_paid`. The M-Pesa Daraja checkout and verification endpoint are not included in this stage, so the payment action explains the setup requirement instead of accepting an unverified payment.

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` and set your Supabase project URL and anon key.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In Supabase Authentication settings, enable email/password and set your local redirect URL to `http://localhost:5173`.
5. Run:

   ```sh
   npm install
   npm run dev
   ```

Without Supabase credentials the app runs in read-only preview mode with sample products. Authentication and database writes require project credentials.

## Public preview

GitHub Pages deployment is configured to publish from the `main` branch after each push. Once the first Pages workflow completes, open:

https://nik90-niko.github.io/chapia-marketplace/

## Supabase setup

Create a Supabase project, then configure:

- `VITE_SUPABASE_URL`: Project URL
- `VITE_SUPABASE_ANON_KEY`: Publishable anon key (safe for browser use when RLS is enabled)

Never put a Supabase service-role key, M-Pesa secret, or other privileged credential in a `VITE_` variable. Seller payment verification must run in a trusted server environment and update `sellers.listing_fee_paid` only after verifying the provider callback. Review the policies and configure email delivery/redirect URLs before production.

## Next stages

The initial schema includes marketplace and seller primitives. Checkout/orders, M-Pesa STK Push and callback verification, delivery workflows, messaging, reviews, ads, and the admin console remain subsequent implementation stages.
