# Atelier Store

A luxury fashion storefront built with Next.js 16, React 19, Tailwind CSS v4, Drizzle ORM and PostgreSQL. Image-led, editorial layout with a monochrome, square-cornered design system.

![Atelier homepage: full-bleed campaign hero with the "Quiet craft, made to last." headline](docs/screenshots/home.jpg)

## About

**Atelier is a fictional brand.** Products, prices, stock levels, store locations and service promises (shipping, returns, repairs, "Made in Italy") are sample content for demonstration only. Photography is hot-linked from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license); shots showing third-party brand marks were excluded or cropped.

What works today:

- **Homepage**: campaign hero, collection tiles, a New arrivals grid read from the database, editorial features, client services and a newsletter sign-up.
- **Collection pages** (`/collections/[category]`): one page per category, newest first, with category links and counts.
- **New arrivals** (`/new-in`): the latest 24 pieces, grouped into This week, Last week, then by month of arrival.
- **Product pages** (`/products/[slug]`): swipeable gallery on mobile, sticky product panel on desktop, sale pricing, per-size stock with sold-out sizes, "only N left" hints, low-stock and sold-out states with a notify-me form, and related products.
- **Catalog in PostgreSQL**: categories, products and per-size stock, with integrity rules enforced by the database. Pages are prerendered from cached queries (Cache Components) and refresh within about a minute of a database change.
- **Real 404 status** for unknown product and collection addresses, checked in Proxy before the page renders.
- **Responsive** from 390 px phones to wide desktops, with an accessible mobile menu.
- **Admin sign-in** (`/sign-in`, `/admin`): email and password for invited admins (public sign-up is off). Create one with `npm run admin:create -- --email you@example.com --name "Your Name"`; the password is asked for and never printed. The admin area is a placeholder for now.

Not built yet: search, account and bag pages (their links show the 404 page). Add to bag, wishlist, newsletter and notify-me only confirm on the page; nothing is stored.

| New arrivals | Product page (mobile) |
| --- | --- |
| ![New arrivals grid with badges, sale price and a sold-out item](docs/screenshots/new-arrivals.jpg) | ![Product page on a phone: gallery, sale price, low stock and size picker](docs/screenshots/product-mobile.jpg) |

![Product page on desktop: large image with the product panel, size picker and stock state](docs/screenshots/product.jpg)

## Tech stack

Next.js 16.5 (App Router, Cache Components) · React 19.3 · TypeScript · Tailwind CSS v4 · Drizzle ORM with node-postgres · PostgreSQL 18 · Better Auth (installed, not enabled yet)

## Setup

Requires a running PostgreSQL server (developed against PostgreSQL 18).

```bash
npm install
cp .env.example .env.local   # set DATABASE_URL and BETTER_AUTH_SECRET
npm run db:create            # create the database in DATABASE_URL if missing
npm run db:migrate           # apply migrations from ./drizzle
npm run db:seed              # load the sample catalog (development only)
npm run admin:create -- --email you@example.com --name "Your Name"   # invite an admin
npm run dev
```

`npm run build` prerenders pages from the database, so PostgreSQL must be running.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app/layout.tsx` | Root layout: fonts, skip link; each area adds its own chrome |
| `src/app/(store)/layout.tsx` | Shop header and footer around every store page (the group doesn't change URLs) |
| `src/app/(store)/page.tsx` | Homepage |
| `src/app/(store)/collections/[slug]/page.tsx`, `src/app/(store)/new-in/page.tsx` | Category pages and New arrivals |
| `src/app/(store)/products/[slug]/page.tsx` | Product detail page |
| `src/app/(store)/sign-in/` | Admin sign-in |
| `src/app/admin/` | Admin area: its own layout (sidebar, top bar) and the dashboard |
| `src/app/not-found.tsx` | App-wide 404 page with the shop header and footer |
| `src/proxy.ts` | Returns HTTP 404 for unknown product and collection slugs; redirects signed-out visitors away from `/admin` |
| `src/lib/auth-options.ts`, `src/lib/auth.ts`, `src/lib/dal.ts` | Better Auth setup and the `requireAdmin()` check |
| `src/app/(store)/design-system/page.tsx` | Design-system reference page, including admin form controls, tables, badges and alerts |
| `src/components/` | Header, footer, mobile menu, product card, purchase panel, newsletter form; `admin/` holds the admin menu and sign-out button |
| `src/lib/catalog.ts` | Storefront types, helpers and editorial content (no database imports) |
| `src/lib/image-loader.ts` | `next/image` loader that resizes via Unsplash's CDN |
| `src/db/index.ts` | Drizzle client over node-postgres (`pg` pool) |
| `src/db/schema.ts` | Catalog schema: `categories`, `products`, `product_stock` |
| `src/db/queries/catalog.ts` | Cached catalog reads used by pages |
| `src/db/seed/data.ts`, `scripts/seed.ts` | Sample catalog and idempotent seed script |
| `scripts/create-db.ts` | Creates the database named in `DATABASE_URL` |
| `src/lib/auth.ts` | Better Auth server instance (Drizzle adapter, `pg`) |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/app/api/auth/[...all]/route.ts` | Better Auth route handler |
| `drizzle.config.ts` | drizzle-kit config, migrations output to `./drizzle` |

## Database scripts

`npm run db:create` · `db:generate` · `db:migrate` · `db:seed` · `db:studio`

Schema changes: edit `src/db/schema.ts`, run `npm run db:generate`, review the generated SQL, then `npm run db:migrate`. Avoid `db:push`.

The app should connect as a role that owns the database but is not a superuser (this project uses `atelier_app`). Creating the database and roles needs a superuser such as `postgres`.

`db:seed` resets the sample products to their seed values; do not run it against a database with real edits.

## Next steps

- Better Auth tables live in `src/db/auth-schema.ts`, re-exported from `src/db/schema.ts`. Regenerate it with `@better-auth/cli generate` from a config that reuses `src/lib/auth-options.ts`, then `npm run db:generate && npm run db:migrate`. Do not generate into `src/db/schema.ts`; it would overwrite the catalog tables.
- Enable auth methods (e.g. `emailAndPassword`) in `src/lib/auth.ts`.

## License

Code is released under the [MIT License](LICENSE). Product photography belongs to its Unsplash contributors and is not covered by this license.
