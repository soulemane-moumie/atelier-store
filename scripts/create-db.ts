// Creates the database named in DATABASE_URL if it does not exist yet.
// Connects to the server's default "postgres" database with the same
// credentials. Run with `npm run db:create`, before `npm run db:migrate`.

import { config } from "dotenv";
import { Client } from "pg";

config({ path: [".env.local", ".env"], quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local.");
  process.exit(1);
}

const target = new URL(url);
const name = decodeURIComponent(target.pathname.slice(1));
if (!/^[a-z_][a-z0-9_]*$/.test(name)) {
  console.error(`Refusing to create database with unexpected name "${name}".`);
  process.exit(1);
}

const admin = new URL(url);
admin.pathname = "/postgres";

const client = new Client({ connectionString: admin.href });

async function main() {
  await client.connect();
  const { rowCount } = await client.query("select 1 from pg_database where datname = $1", [name]);
  if (rowCount) {
    console.log(`Database "${name}" already exists on ${target.host}.`);
  } else {
    await client.query(`create database "${name}"`);
    console.log(`Created database "${name}" on ${target.host}.`);
  }
}

main()
  .catch((error: Error & { code?: string }) => {
    console.error(
      error.code === "28P01"
        ? "Password authentication failed: check the password in DATABASE_URL (.env.local)."
        : error,
    );
    process.exitCode = 1;
  })
  .finally(() => client.end());
