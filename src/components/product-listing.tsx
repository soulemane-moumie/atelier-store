import Link from "next/link";
import type { CategorySummary } from "@/db/queries/catalog";
import { categoryHref, type Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";

/**
 * Listing layout shared by category pages and New In: heading, category
 * chips (the current one marked with aria-current) and the product grid.
 */
export function ProductListing({
  kicker,
  title,
  products,
  categories,
  current,
}: {
  kicker: string;
  title: string;
  products: Product[];
  categories: CategorySummary[];
  /** Slug of the current category, or "new-in". */
  current: string;
}) {
  const total = categories.reduce((sum, c) => sum + c.productCount, 0);
  const chips = [
    { key: "new-in", label: "New In", href: "/new-in", count: total },
    ...categories.map((c) => ({
      key: c.slug,
      label: c.name,
      href: categoryHref(c.slug),
      count: c.productCount,
    })),
  ];

  return (
    <section aria-labelledby="listing-title" className="container-site pt-4 pb-section lg:pt-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-caption uppercase text-muted">
          <li>
            <Link href="/" className="link-muted">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">
            {title}
          </li>
        </ol>
      </nav>

      <header className="mt-block flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="stack gap-3">
          <p className="eyebrow text-muted">{kicker}</p>
          <h1 id="listing-title" className="heading-section">
            {title}
          </h1>
        </div>
        <p className="text-body-sm text-muted">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
        </p>
      </header>

      <nav aria-label="Categories" className="-mx-gutter mt-block hairline-t hairline-b">
        <ul className="flex gap-6 overflow-x-auto px-gutter py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((chip) => (
            <li key={chip.key} className="shrink-0">
              <Link
                href={chip.href}
                aria-current={chip.key === current ? "page" : undefined}
                className="eyebrow link-nav whitespace-nowrap aria-[current=page]:text-ink text-muted hover:text-ink"
              >
                {chip.label}
                <span className="ml-1.5 font-normal">({chip.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {products.length > 0 ? (
        <ul className="product-grid mt-block">
          {products.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-section flex flex-col items-center text-center">
          <p className="heading-ui">Nothing here yet</p>
          {current === "new-in" ? (
            <p className="mt-3 text-body text-muted">New pieces arrive every season. Please check back soon.</p>
          ) : (
            <>
              <p className="mt-3 text-body text-muted">New pieces for this collection are on their way.</p>
              <Link href="/new-in" className="btn btn-secondary mt-8">
                Shop new arrivals
              </Link>
            </>
          )}
        </div>
      )}
    </section>
  );
}
