// Creates an admin account, or gives an existing account the admin role.
// Public sign-up is off, so this is how admins are invited.
//
//   npm run admin:create -- --email you@example.com --name "Your Name"
//
// The password is asked for without echoing it. In a non-interactive shell,
// set ADMIN_PASSWORD instead. It is never printed or logged.
//
// Builds its own Better Auth instance and pg client: src/lib/auth.ts and
// src/db/index.ts import "server-only" and only run inside Next.js.

import { config } from "dotenv";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { parseArgs } from "node:util";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import { authOptions, MIN_PASSWORD_LENGTH } from "../src/lib/auth-options";

config({ path: [".env.local", ".env"], quiet: true });

const { values } = parseArgs({
  options: { email: { type: "string" }, name: { type: "string" } },
});
const email = values.email?.trim().toLowerCase();
if (!email || !values.name?.trim()) {
  console.error('Usage: npm run admin:create -- --email you@example.com --name "Your Name"');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env.local.");
  process.exit(1);
}

/** Reads a line from the terminal without echoing it. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const { stdin, stdout } = process;
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let input = "";
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          return resolve(input);
        }
        if (char === "\u0003") return reject(new Error("Cancelled."));
        if (char === "\u007f" || char === "\b") input = input.slice(0, -1);
        else input += char;
      }
    };
    stdin.on("data", onData);
  });
}

async function readPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (!process.stdin.isTTY) {
    throw new Error("No terminal to ask for a password. Set ADMIN_PASSWORD instead.");
  }
  const password = await askHidden("Password: ");
  if ((await askHidden("Repeat password: ")) !== password) throw new Error("Passwords don't match.");
  return password;
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });
const auth = betterAuth({
  ...authOptions,
  database: drizzleAdapter(db, { provider: "pg", schema }),
});

async function main() {
  const [existing] = await db.select().from(schema.user).where(eq(schema.user.email, email!));
  if (existing) {
    await db.update(schema.user).set({ role: "admin" }).where(eq(schema.user.id, existing.id));
    console.log(`${email} already has an account; it now has the admin role.`);
    return;
  }

  const password = await readPassword();
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`The password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  // Called on the server without a session, so the admin plugin allows it.
  await auth.api.createUser({
    body: { email: email!, password, name: values.name!.trim(), role: "admin" },
  });
  console.log(`Created admin account for ${email}. Sign in at /sign-in.`);
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
