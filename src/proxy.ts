import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

// Returns a real HTTP 404 for unknown product and collection slugs.
//
// Under Cache Components a page streams its prerendered shell (status 200)
// before notFound() can run, so the status can only be decided here, before
// rendering starts. Known slugs are kept in memory and refreshed at most once
// a minute, matching the catalog's cacheLife("minutes"), so most requests
// never touch the database.

const TTL_MS = 60_000;

type KnownSlugs = { at: number; products: Set<string>; categories: Set<string> };
let known: KnownSlugs | undefined;
let refreshing: Promise<KnownSlugs> | undefined;

async function knownSlugs(): Promise<KnownSlugs> {
  if (known && Date.now() - known.at < TTL_MS) return known;
  refreshing ??= Promise.all([
    db.select({ slug: products.slug }).from(products),
    db.select({ slug: categories.slug }).from(categories),
  ])
    .then(([productRows, categoryRows]) => {
      known = {
        at: Date.now(),
        products: new Set(productRows.map((r) => r.slug)),
        categories: new Set(categoryRows.map((r) => r.slug)),
      };
      return known;
    })
    .finally(() => {
      refreshing = undefined;
    });
  return refreshing;
}

export async function proxy(request: NextRequest) {
  const [, section, rawSlug] = request.nextUrl.pathname.split("/");
  const slug = decodeURIComponent(rawSlug ?? "");

  let slugs: KnownSlugs;
  try {
    slugs = await knownSlugs();
  } catch {
    // Database unreachable: let the page render; it falls back to notFound().
    return NextResponse.next();
  }

  const exists = section === "products" ? slugs.products.has(slug) : slugs.categories.has(slug);
  if (exists) return NextResponse.next();

  // No route matches this path, so Next.js serves app/not-found.tsx with 404.
  return NextResponse.rewrite(new URL("/_not-found", request.url));
}

export const config = {
  matcher: ["/products/:slug", "/collections/:slug"],
};
