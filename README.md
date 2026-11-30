# بعدش چی؟ — What Should I Do?

A Persian, RTL activity discovery product for finding something age-safe and enjoyable to do with the time, mood, budget, setting, company, and materials at hand.

## Stack

- Astro SSR with the Netlify adapter and React islands.
- Supabase Auth and PostgreSQL with row-level security on every user-data table.
- 81 detailed starter activities across five categories.

## Local setup

1. Copy `.env.example` to `.env` and set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` to the project's URL and publishable key. These are public browser configuration values; never put a service-role key in a `PUBLIC_` variable.
2. Run `npm install` and `npm run dev`.
3. The migration in `supabase/migrations/20261130000000_product_schema.sql` creates the schema, policies, categories, and starter activities. It has already been applied to the connected Supabase project.

## Production configuration

Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` in Netlify's environment variable settings for production, deploy previews, and branch deploys as needed. Set `NODE_VERSION=22`. Build with `npm run build`, publish `dist/` using Astro's generated Netlify SSR function.

The Supabase publishable key is safe to expose in a browser because RLS is the authorization boundary. Never ship the Supabase service-role key to the client.

## Access control

- `profiles`, `preferences`, `favorites`, `recommendation_history`, `ratings`, and `deletion_requests` are limited to their owner.
- Public activities and active categories are readable without an account.
- User-created activities must be private and owned by the author.
- Admin roles cannot be inserted, updated, or deleted through the public API. To grant an administrator, first create and verify their Auth account, then insert the user's UUID into `public.admin_roles` from a trusted Supabase SQL session. Do not expose this grant operation in the application.
- The admin interface uses database RLS and the `is_admin()` function for its authorization check.

## Important product settings

Configure Supabase Auth's production Site URL and redirect URL allowlist for the final Netlify hostname before enabling email sign-up and password recovery. Email confirmation depends on the project's Auth email settings. Account-removal requests are stored privately for administrator follow-up.

## Data and recommendations

Recommendations first filter by mood, available minutes, location, company, available materials, and budget. The ranking then considers energy, declared category interests, and the user's recent recommendation history. Dismissed items are recorded and deprioritized alongside viewed items.

## Commands

- `npm run dev` — local SSR development server.
- `npm run check` — Astro and TypeScript diagnostics.
- `npm run build` — production Netlify build.

