// Drizzle schema entry point, shared by the runtime client (src/db/index.ts),
// Better Auth's adapter and drizzle-kit.
//
// Catalog: categories 1──< products 1──< product_stock
//
// Better Auth tables, when added, must be generated into a separate file
// (src/db/auth-schema.ts) and re-exported from here — generating with
// `--output src/db/schema.ts` would overwrite the catalog tables below.

import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const productBadge = pgEnum("product_badge", ["New", "Exclusive", "Last pieces"]);

export type ProductImage = { src: string; alt: string };

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    priceCents: integer("price_cents").notNull(),
    compareAtPriceCents: integer("compare_at_price_cents"),
    badge: productBadge("badge"),
    sku: text("sku").notNull().unique(),
    color: text("color").notNull(),
    /** Number of colourways, shown on cards ("3 colours"). Display only. */
    colourCount: integer("colour_count").notNull().default(1),
    description: text("description").notNull(),
    features: text("features").array().notNull().default(sql`'{}'::text[]`),
    composition: text("composition").notNull(),
    care: text("care").notNull(),
    madeIn: text("made_in").notNull(),
    /** First entry is the primary image; the rest are detail shots. */
    images: jsonb("images").$type<ProductImage[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("products_category_id_idx").on(t.categoryId),
    index("products_created_at_idx").on(t.createdAt),
    check("products_price_non_negative", sql`${t.priceCents} >= 0`),
    check(
      "products_compare_at_above_price",
      sql`${t.compareAtPriceCents} IS NULL OR ${t.compareAtPriceCents} > ${t.priceCents}`,
    ),
    check("products_has_image", sql`jsonb_array_length(${t.images}) > 0`),
  ],
);

/** Units on hand per product and size. One-size products have a single row. */
export const productStock = pgTable(
  "product_stock",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text("size").notNull(),
    quantity: integer("quantity").notNull().default(0),
    /** Display order of sizes (XS before S). */
    position: integer("position").notNull().default(0),
  },
  (t) => [
    unique("product_stock_product_size_unique").on(t.productId, t.size),
    check("product_stock_quantity_non_negative", sql`${t.quantity} >= 0`),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  stock: many(productStock),
}));

export const productStockRelations = relations(productStock, ({ one }) => ({
  product: one(products, { fields: [productStock.productId], references: [products.id] }),
}));

export type CategoryRow = typeof categories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type ProductStockRow = typeof productStock.$inferSelect;
