import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

// Data access layer for auth: the one place that reads the session.
//
// Every admin page AND every admin server action must call requireAdmin()
// itself. Layouts don't re-run on client navigation, and server actions can
// be called directly, so a check higher up the tree is not protection.
// Session reads are per request: call them inside a <Suspense> boundary.

/** The current session, or null. Deduplicated within one request. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

const isAdmin = (role: string | null | undefined) =>
  (role ?? "").split(",").some((r) => r.trim() === "admin");

/**
 * The signed-in admin. Visitors who aren't signed in go to /sign-in;
 * signed-in users without the admin role get a 404, so the admin area
 * doesn't reveal itself.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  const { user } = session;
  if (!isAdmin(user.role) || user.banned) notFound();
  return { id: user.id, name: user.name, email: user.email };
}
