import type { Metadata } from "next";
import { ProductListing } from "@/components/product-listing";
import { getArrivalGroups, getCategories } from "@/db/queries/catalog";

export const metadata: Metadata = {
  title: "New arrivals",
  description: "The latest pieces from Atelier, newest first.",
};

export default async function NewArrivalsPage() {
  const [groups, categories] = await Promise.all([getArrivalGroups(), getCategories()]);

  return (
    <ProductListing
      kicker="Just in"
      title="New arrivals"
      sections={groups.map((group) => ({ title: group.label, products: group.products }))}
      categories={categories}
      current="new-in"
    />
  );
}
