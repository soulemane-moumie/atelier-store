import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import type { SlugKind } from "@/db/queries/slugs";

// Returns a real HTTP 404 for unknown product and collection slugs, and
// redirects signed-out visitors away from /admin (see proxy()).
//
// Under Cache Components a page streams its prerendered shell (status 200)
// before notFound() can run, so the status can only be decided here, before
// rendering starts. Known slugs are kept in memory and refreshed at most once
// a minute, so most requests never touch the database. A slug missing from
// that copy is looked up once before answering 404, so new products work
// immediately.
//
// The database must never take pages down: every lookup has a time limit,
// a failed refresh keeps the last good copy, and with no copy at all the
// request goes through and the page falls back to notFound().

const TTL_MS = 60_000;
const RETRY_AFTER_FAILURE_MS = 5_000;
const LOOKUP_TIMEOUT_MS = 2_000;

type KnownSlugs = Record<SlugKind, Set<string>>;
let known: KnownSlugs | undefined;
let knownAt = 0;
let failedAt = 0;
let refreshing: Promise<void> | undefined;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Slug lookup timed out after ${ms} ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Imported lazily so a misconfigured database module (e.g. DATABASE_URL
// unset, which throws on import) is caught here instead of failing Proxy.
const slugQueries = () => import("@/db/queries/slugs");

async function knownSlugs(): Promise<KnownSlugs | undefined> {
  const now = Date.now();
  const fresh = known && now - knownAt < TTL_MS;
  const backingOff = now - failedAt < RETRY_AFTER_FAILURE_MS;
  if (!fresh && !backingOff) {
    refreshing ??= withTimeout(
      slugQueries().then((q) => q.getKnownSlugs()),
      LOOKUP_TIMEOUT_MS,
    )
      .then((slugs) => {
        known = slugs;
        knownAt = Date.now();
      })
      .catch(() => {
        failedAt = Date.now(); // keep the last good copy, if any
      })
      .finally(() => {
        refreshing = undefined;
      });
    await refreshing;
  }
  return known;
}

async function exists(kind: SlugKind, slug: string): Promise<boolean | undefined> {
  const slugs = await knownSlugs();
  if (slugs?.[kind].has(slug)) return true;
  // The database just failed to answer: don't make this request wait too.
  if (Date.now() - failedAt < RETRY_AFTER_FAILURE_MS) return slugs ? false : undefined;
  try {
    const found = await withTimeout(
      slugQueries().then((q) => q.slugExists(kind, slug)),
      LOOKUP_TIMEOUT_MS,
    );
    if (found) slugs?.[kind].add(slug);
    return found;
  } catch {
    return undefined; // unknown: the database could not answer
  }
}

const notFound = (request: NextRequest) =>
  // Rewrite to the built-in not-found route, which answers with status 404.
  NextResponse.rewrite(new URL("/_not-found", request.url));

export async function proxy(request: NextRequest) {
  const [, section, rawSlug = ""] = request.nextUrl.pathname.split("/");

  // Admin: an optimistic cookie check only, so signed-out visitors get a
  // real redirect before rendering. It is not the security check: a cookie
  // can be stale or forged, so every admin page and server action still
  // calls requireAdmin() (src/lib/dal.ts).
  if (section === "admin") {
    return getSessionCookie(request)
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/sign-in", request.url));
  }

  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return notFound(request); // malformed percent-encoding can't be a real slug
  }

  const found = await exists(section === "products" ? "products" : "categories", slug);
  // undefined: database unreachable, so let the page decide.
  return found === false ? notFound(request) : NextResponse.next();
}

export const config = {
  matcher: ["/products/:slug", "/collections/:slug", "/admin", "/admin/:path*"],
};
