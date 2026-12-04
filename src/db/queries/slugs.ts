import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

// Uncached slug lookups for src/proxy.ts. Proxy runs before rendering,
// outside the "use cache" model, so these read the database directly and
// Proxy keeps its own short-lived copy. Keep them small: they sit on the
// request path of every product and collection page.

export type SlugKind = "products" | "categories";

/** Every product and category slug. */
export async function getKnownSlugs(): Promise<Record<SlugKind, Set<string>>> {
  const [productRows, categoryRows] = await Promise.all([
    db.select({ slug: products.slug }).from(products),
    db.select({ slug: categories.slug }).from(categories),
  ]);
  return {
    products: new Set(productRows.map((r) => r.slug)),
    categories: new Set(categoryRows.map((r) => r.slug)),
  };
}

/** Whether one slug exists: a single unique-index lookup. */
export async function slugExists(kind: SlugKind, slug: string): Promise<boolean> {
  const table = kind === "products" ? products : categories;
  const rows = await db.select({ slug: table.slug }).from(table).where(eq(table.slug, slug)).limit(1);
  return rows.length > 0;
}
