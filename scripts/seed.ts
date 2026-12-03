// Loads the sample catalog into the database. Safe to re-run:
// categories and products are upserted by slug, and each product's stock rows
// are replaced. Run with `npm run db:seed` (after `npm run db:migrate`).
//
// Builds its own client instead of importing src/db/index.ts, which imports
// "server-only" and so can only run inside Next.js.

import { config } from "dotenv";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import { seedProducts } from "../src/db/seed/data";

config({ path: [".env.local", ".env"], quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local.");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema });
const { categories, products, productStock } = schema;

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function main() {
  // Categories, in first-seen order.
  const categoryNames = [...new Set(seedProducts.map((p) => p.category))];
  const categoryRows = await db
    .insert(categories)
    .values(categoryNames.map((name) => ({ name, slug: slugify(name) })))
    .onConflictDoUpdate({ target: categories.slug, set: { name: sql`excluded.name` } })
    .returning({ id: categories.id, slug: categories.slug });
  const categoryId = new Map(categoryRows.map((c) => [c.slug, c.id]));

  // Products: the first item in the seed list gets the newest created_at, so
  // "New arrivals" keeps the seed order.
  const now = Date.now();
  for (const [index, p] of seedProducts.entries()) {
    const values = {
      slug: p.slug,
      name: p.name,
      categoryId: categoryId.get(slugify(p.category))!,
      priceCents: p.price * 100,
      compareAtPriceCents: p.compareAtPrice !== undefined ? p.compareAtPrice * 100 : null,
      badge: p.badge ?? null,
      sku: p.sku,
      color: p.color,
      colourCount: p.colors,
      description: p.description,
      features: p.features,
      composition: p.composition,
      care: p.care,
      madeIn: p.madeIn,
      images: [p.image, ...p.details],
      createdAt: new Date(now - index * 60_000),
    };
    const { slug, ...update } = values;

    const [row] = await db
      .insert(products)
      .values(values)
      .onConflictDoUpdate({ target: products.slug, set: { ...update, updatedAt: new Date() } })
      .returning({ id: products.id });

    // Replace this product's stock rows atomically.
    await db.transaction(async (tx) => {
      await tx.delete(productStock).where(eq(productStock.productId, row.id));
      await tx.insert(productStock).values(
        p.sizes.map((size, position) => ({
          productId: row.id,
          size: size.label,
          quantity: size.stock,
          position,
        })),
      );
    });
    console.log(`  ${slug}: ${p.sizes.length} stock row(s)`);
  }

  const [counts] = await db.execute<{ categories: number; products: number; stock: number }>(sql`
    select
      (select count(*)::int from ${categories}) as categories,
      (select count(*)::int from ${products}) as products,
      (select count(*)::int from ${productStock}) as stock
  `).then((r) => r.rows);
  console.log(
    `Seeded. Database now has ${counts.categories} categories, ${counts.products} products, ${counts.stock} stock rows.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
