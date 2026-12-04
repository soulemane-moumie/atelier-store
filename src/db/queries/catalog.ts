import "server-only";
import { asc, desc, eq, ne, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { categories, products, productStock, type CategoryRow, type ProductRow, type ProductStockRow } from "@/db/schema";
import type { Product } from "@/lib/catalog";

// Catalog reads for the storefront. Each function is cached ("use cache") so
// pages that call it can still be prerendered under Cache Components.
// Invalidate with revalidateTag("catalog") (or "product:<slug>") after writes.

/** Relational-query options shared by every product read. */
const withCategoryAndStock = () => ({
  category: true as const,
  stock: { orderBy: [asc(productStock.position)] },
});

type ProductWithRelations = ProductRow & {
  category: CategoryRow;
  stock: ProductStockRow[];
};

/** Maps database rows onto the storefront's `Product` shape. */
function toProduct(row: ProductWithRelations): Product {
  const [image, ...details] = row.images;
  return {
    slug: row.slug,
    name: row.name,
    category: row.category.name,
    categorySlug: row.category.slug,
    price: row.priceCents,
    compareAtPrice: row.compareAtPriceCents ?? undefined,
    badge: row.badge ?? undefined,
    colors: row.colourCount,
    color: row.color,
    sku: row.sku,
    image,
    details,
    description: row.description,
    features: row.features,
    composition: row.composition,
    care: row.care,
    madeIn: row.madeIn,
    sizes: row.stock.map((s) => ({ label: s.size, stock: s.quantity })),
  };
}

/** Newest products first. */
export async function getNewArrivals(limit = 8): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const rows = await db.query.products.findMany({
    with: withCategoryAndStock(),
    orderBy: [desc(products.createdAt), asc(products.id)],
    limit,
  });
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `product:${slug}`);

  const row = await db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: withCategoryAndStock(),
  });
  return row ? toProduct(row) : undefined;
}

async function categoryIdBySlug(slug: string): Promise<number | undefined> {
  const [row] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug));
  return row?.id;
}

/** Other products, same category first, then newest. */
export async function getRelatedProducts(
  slug: string,
  categorySlug: string,
  limit = 4,
): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  // Relational queries rewrite every column in a raw `sql` filter to the
  // products table, so a subquery on categories cannot be inlined here.
  const categoryId = (await categoryIdBySlug(categorySlug)) ?? -1;
  const sameCategory = sql`${products.categoryId} = ${categoryId}`;
  const rows = await db.query.products.findMany({
    where: ne(products.slug, slug),
    with: withCategoryAndStock(),
    orderBy: [desc(sameCategory), desc(products.createdAt), asc(products.id)],
    limit,
  });
  return rows.map(toProduct);
}

/** Every product slug, for generateStaticParams. */
export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const rows = await db.select({ slug: products.slug }).from(products).orderBy(asc(products.slug));
  return rows.map((r) => r.slug);
}

/* ---------------------------------------------------------------------------
   Categories (collection pages)
   ------------------------------------------------------------------------ */

export type CategorySummary = { slug: string; name: string; productCount: number };

/** Every category with its number of products, alphabetically. */
export async function getCategories(): Promise<CategorySummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  return db
    .select({
      slug: categories.slug,
      name: categories.name,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));
}

/** Products in one category, newest first. */
export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `category:${categorySlug}`);

  const categoryId = await categoryIdBySlug(categorySlug);
  if (categoryId === undefined) return [];
  const rows = await db.query.products.findMany({
    where: eq(products.categoryId, categoryId),
    with: withCategoryAndStock(),
    orderBy: [desc(products.createdAt), asc(products.id)],
  });
  return rows.map(toProduct);
}

/* ---------------------------------------------------------------------------
   New arrivals page
   ------------------------------------------------------------------------ */

/** Most pieces the New Arrivals page lists. */
export const NEW_ARRIVALS_LIMIT = 24;

export type ArrivalGroup = { label: string; products: Product[] };

const DAY_MS = 24 * 60 * 60 * 1000;
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** "This week", "Last week", then the month the piece arrived. */
function arrivalLabel(createdAt: Date, now: number): string {
  const days = (now - createdAt.getTime()) / DAY_MS;
  if (days < 7) return "This week";
  if (days < 14) return "Last week";
  return monthLabel.format(createdAt);
}

/**
 * The latest products, newest first, grouped by when they arrived. The
 * current time is read here, inside the cache, so the page stays
 * prerendered; labels refresh with the cache.
 */
export async function getArrivalGroups(): Promise<ArrivalGroup[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const rows = await db.query.products.findMany({
    with: withCategoryAndStock(),
    orderBy: [desc(products.createdAt), asc(products.id)],
    limit: NEW_ARRIVALS_LIMIT,
  });

  const now = Date.now();
  const groups: ArrivalGroup[] = [];
  for (const row of rows) {
    const label = arrivalLabel(row.createdAt, now);
    const last = groups.at(-1);
    if (last?.label === label) last.products.push(toProduct(row));
    else groups.push({ label, products: [toProduct(row)] });
  }
  return groups;
}

/** Every product, newest first (the New In page). */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const rows = await db.query.products.findMany({
    with: withCategoryAndStock(),
    orderBy: [desc(products.createdAt), asc(products.id)],
  });
  return rows.map(toProduct);
}
