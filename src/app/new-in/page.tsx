import type { Metadata } from "next";
import { ProductListing } from "@/components/product-listing";
import { getAllProducts, getCategories } from "@/db/queries/catalog";

export const metadata: Metadata = {
  title: "New In",
  description: "The latest pieces from Atelier, newest first.",
};

export default async function NewInPage() {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

  return (
    <ProductListing
      kicker="Just in"
      title="New In"
      products={products}
      categories={categories}
      current="new-in"
    />
  );
}
