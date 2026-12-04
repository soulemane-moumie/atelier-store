# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js 16.5 — read the bundled docs first

This project runs Next.js 16.5 / React 19.3, which differ from older training data. Before writing Next.js code, consult the version-matched docs in `node_modules/next/dist/docs/` (`index.md`, `llms.txt`, `app/`, `architecture/`, `messages/`). Notable settings in `next.config.ts`:

- `cacheComponents: true` and `partialPrefetching: true` are enabled — data fetching and caching follow the Cache Components model, not the legacy `fetch`/`revalidate` defaults.
- Tailwind CSS v4 is wired through a Turbopack loader rule (`@tailwindcss/turbopack`) on `*.css`; there is no PostCSS config. Theme tokens live in `src/app/globals.css` via `@theme inline`.
- Route props use the generated global types (e.g. `LayoutProps<"/">` in `src/app/layout.tsx`).

## Commands

```bash
npm run dev          # next dev (Turbopack)
npm run build        # next build
npm run lint         # eslint (flat config: next core-web-vitals + typescript)
npm run db:create    # create the database in DATABASE_URL if missing
npm run db:generate  # drizzle-kit generate → SQL migrations in ./drizzle
npm run db:migrate   # apply migrations
npm run db:push      # push schema directly — don't use; see Database conventions
npm run db:studio    # Drizzle Studio
npm run db:seed      # load the sample catalog (idempotent; run after db:migrate)
npm run admin:create -- --email a@b.com --name "Name"  # invite an admin (asks for the password)
```

No test runner is configured. Environment: copy `.env.example` to `.env.local` and set `DATABASE_URL` (local PostgreSQL, e.g. `postgresql://atelier_app:PASSWORD@localhost:5432/atelier_store`) and `BETTER_AUTH_SECRET`. `drizzle.config.ts` loads `.env.local` then `.env` via dotenv.

## Architecture

App Router app under `src/`, path alias `@/*` → `src/*`.

- **Database**: `src/db/index.ts` exports `db` (Drizzle over node-postgres) built with the full `schema` module; it throws at import if `DATABASE_URL` is missing. See **Database conventions** below.
- **Auth**: Better Auth, email + password for invited admins only — public sign-up is disabled and there are no customer accounts. Options shared by the app and scripts live in `src/lib/auth-options.ts` (no server-only imports); `src/lib/auth.ts` adds the Drizzle adapter and `nextCookies()`, which must stay last in `plugins`. The `admin()` plugin gives users a `role`; admins have `role = "admin"` and are created with `npm run admin:create`. `src/app/api/auth/[...all]/route.ts` mounts the handler; `src/lib/auth-client.ts` is the React client (`NEXT_PUBLIC_BETTER_AUTH_URL`, which must match the origin the app runs on, as must `BETTER_AUTH_URL`).
- **Admin access**: `src/lib/dal.ts` is the only place that reads the session. Every admin page **and** every admin server action calls `requireAdmin()` itself (signed out → `/sign-in`, not an admin → 404); layouts don't re-run on client navigation, so a layout check is not protection. Session reads are per request, so put them inside `<Suspense>`. Proxy only does an optimistic cookie redirect for `/admin`, never the real check. Admin pages must not read through the cached storefront queries.
- **Layouts**: `src/app/layout.tsx` is the only root layout (html, fonts, skip link) and renders no chrome. Shop pages live in the `(store)` route group, whose layout adds the header, footer and `<main id="main">`; `src/app/admin/layout.tsx` adds the admin sidebar and top bar instead. `src/app/not-found.tsx` renders inside the root layout only, so it brings the shop header and footer itself. New shop pages go under `(store)`; new admin sections go under `admin/` and into the `sections` list in its layout once the page exists.
- **Design system**: tokens and primitives live in `src/app/globals.css` and are shown on `/design-system`. Admin UI reuses them: `field` (+ `field-select`, `field-textarea`), `check`, `table-data`, `badge`, `alert` (+ `alert-success`, `alert-critical`). Add new primitives there, with an example on that page, rather than one-off styles.
- Server-only modules (`src/db`, `src/lib/auth.ts`, `src/lib/dal.ts`) import `"server-only"` — never import them from client components; use `authClient` there.

## Database conventions

- **Local PostgreSQL, `pg` driver.** The database is a local PostgreSQL 18 (Windows service `postgresql-x64-18`, port 5432, database `atelier_store`), reached through `drizzle-orm/node-postgres` and a single `pg` `Pool` kept on `globalThis`. There is no Neon: don't reintroduce `@neondatabase/serverless` or `neon-http`. `DATABASE_URL` lives in `.env.local` and connects as `atelier_app`, a non-superuser role that owns `atelier_store` and its objects (no CREATEDB or CREATEROLE) — never print it or its password. Cluster-level work (new roles, `db:create` on a fresh machine) needs the `postgres` superuser; don't switch the app back to it.
- **Scope.** The schema covers only `categories` 1──< `products` 1──< `product_stock`. Carts, orders, payments, reviews, wishlists and product variants are deliberately out of scope until the user asks for them.
- **Stock is one row per product + size** (`product_stock`: `size`, `quantity`, `position` for display order, unique per product). These rows are not variants — no SKU, price or colour of their own; one-size items have a single `One size` row. The product-level state (In stock / Low / Sold out) is never stored; it is derived from the rows by `stockState()` in `src/lib/catalog.ts`.
- **Money is integer cents** (`*_cents` columns, `Product.price` in cents); `formatPrice()` takes cents. Product images are a jsonb `{src, alt}[]` whose first entry is the primary image.
- **Rules live in the database.** Checks (non-negative price and stock, sale price above price, at least one image), unique keys and FKs (`products → categories` restrict, `product_stock → products` cascade) are enforced by PostgreSQL; add new invariants as constraints too, not only in app code.
- **Migrations only.** Change `src/db/schema.ts` → `npm run db:generate` → read the generated SQL → `npm run db:migrate`; keep `./drizzle` under version control. Don't use `db:push`. Fresh setup: `db:create`, `db:migrate`, `db:seed`.
- **Reads go through `src/db/queries/`.** Pages never query `db` directly. Each query function is `server-only` and starts with `"use cache"` + `cacheLife("minutes")` + `cacheTag("catalog")` (plus `product:<slug>` where useful) so pages stay prerendered; call `revalidateTag("catalog")` after any write. Rows are mapped to the `Product` type in `src/lib/catalog.ts`, which must stay free of DB imports because client components import it.
- **No raw `sql` subqueries on other tables inside `db.query.*`.** The relational builder rewrites every column in a `where`/`orderBy` `sql` fragment to the root table (`categories.id` became `"products"."id"`, silently matching nothing). Look up ids with `db.select()` first, as `categoryIdBySlug()` does.
- **HTTP 404 comes from `src/proxy.ts`.** Under Cache Components `notFound()` in a page still answers 200. Proxy checks `/products/:slug` and `/collections/:slug` against slugs it keeps in memory for 60 s (a miss is looked up once before answering 404) and rewrites unknown ones to `/_not-found`. Its lookups live in `src/db/queries/slugs.ts`, the one uncached query module, because Proxy runs outside `"use cache"`. Proxy must never take pages down: lookups have time limits, and if the database can't answer the request goes through. New slug routes need adding to its matcher. Menu and tile links in `src/lib/catalog.ts` must use real category slugs.
- **Build needs the database.** `next build` prerenders pages from it, so PostgreSQL must be running and `DATABASE_URL` set.
- **Scripts outside Next build their own `pg` client** (`scripts/seed.ts`, `scripts/create-db.ts`, run with tsx) — never import `src/db/index.ts`, which imports `server-only`. The seed must stay idempotent: upsert by `slug`, replace each product's stock rows in one transaction.
- **Better Auth tables** live in `src/db/auth-schema.ts` (re-exported from `src/db/schema.ts`). After changing auth options or plugins, regenerate it with a temporary config that spreads `authOptions` over `drizzleAdapter(drizzle.mock(), { provider: "pg" })` (the CLI can't load `src/lib/auth.ts`, which imports `server-only`), then `npx @better-auth/cli generate --config <that file> --output src/db/auth-schema.ts`, then `db:generate`, read the SQL, and `db:migrate`. Never generate into `src/db/schema.ts` — it would overwrite the catalog tables.
