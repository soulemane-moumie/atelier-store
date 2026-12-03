# Atelier Store

Next.js (App Router) + TypeScript + Tailwind CSS, with Better Auth, Drizzle ORM and Neon Postgres.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and BETTER_AUTH_SECRET
npm run dev
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/db/index.ts` | Drizzle client over the Neon serverless HTTP driver |
| `src/db/schema.ts` | Drizzle schema entry point (empty) |
| `src/lib/auth.ts` | Better Auth server instance (Drizzle adapter, `pg`) |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/app/api/auth/[...all]/route.ts` | Better Auth route handler |
| `drizzle.config.ts` | drizzle-kit config, migrations output to `./drizzle` |

## Database scripts

`npm run db:generate` · `db:migrate` · `db:push` · `db:studio`

## Next steps

- Generate Better Auth tables: `npx @better-auth/cli generate --output src/db/schema.ts`, then `npm run db:generate && npm run db:migrate`.
- Enable auth methods (e.g. `emailAndPassword`) in `src/lib/auth.ts`.
