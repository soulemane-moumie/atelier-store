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
npm run db:generate  # drizzle-kit generate → SQL migrations in ./drizzle
npm run db:migrate   # apply migrations
npm run db:push      # push schema directly (no migration files)
npm run db:studio    # Drizzle Studio
```

No test runner is configured. Environment: copy `.env.example` to `.env.local` and set `DATABASE_URL` (Neon) and `BETTER_AUTH_SECRET`. `drizzle.config.ts` loads `.env.local` then `.env` via dotenv.

## Architecture

App Router app under `src/`, path alias `@/*` → `src/*`.

- **Database**: `src/db/index.ts` exports `db`, a Drizzle client over the Neon serverless **HTTP** driver (`drizzle-orm/neon-http`), built with the full `schema` module. It throws at import if `DATABASE_URL` is missing. `src/db/schema.ts` is the single schema entry point for both the runtime client and drizzle-kit — it is currently empty.
- **Auth**: `src/lib/auth.ts` is the Better Auth server instance using the Drizzle adapter (`provider: "pg"`) with the same schema; the `nextCookies()` plugin must stay last in `plugins`. No auth methods are enabled yet. `src/app/api/auth/[...all]/route.ts` mounts it via `toNextJsHandler`. `src/lib/auth-client.ts` is the React client (`NEXT_PUBLIC_BETTER_AUTH_URL`).
- Server-only modules (`src/db`, `src/lib/auth.ts`) import `"server-only"` — never import them from client components; use `authClient` there.

To set up auth tables: `npx @better-auth/cli generate --output src/db/schema.ts`, then `npm run db:generate && npm run db:migrate`.
