import Link from "next/link";
import { NEW_ARRIVALS_LIMIT, type CategorySummary } from "@/db/queries/catalog";
import { categoryHref, type Product } from "@/lib/catalog";
import { ProductCard } from "./product-card";

/** A run of products, optionally under its own heading. */
export type ListingSection = { title?: string; products: Product[] };

/**
 * Listing layout shared by category pages and New Arrivals: heading, category
 * chips (the current one marked with aria-current) and one product grid per
 * section.
 */
export function ProductListing({
  kicker,
  title,
  sections,
  categories,
  current,
}: {
  kicker: string;
  title: string;
  sections: ListingSection[];
  categories: CategorySummary[];
  /** Slug of the current category, or "new-in". */
  current: string;
}) {
  const count = sections.reduce((sum, s) => sum + s.products.length, 0);
  const total = categories.reduce((sum, c) => sum + c.productCount, 0);
  const chips = [
    { key: "new-in", label: "New In", href: "/new-in", count: Math.min(total, NEW_ARRIVALS_LIMIT) },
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
          <Pieces count={count} />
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

      {count > 0 ? (
        sections.map((section, i) =>
          section.title ? (
            <section
              key={section.title}
              aria-labelledby={`listing-section-${i}`}
              className={i > 0 ? "mt-section" : "mt-block"}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 id={`listing-section-${i}`} className="heading-ui">
                  {section.title}
                </h2>
                <p className="text-caption uppercase text-muted">
                  <Pieces count={section.products.length} />
                </p>
              </div>
              <ProductGrid products={section.products} className="mt-6" />
            </section>
          ) : (
            <ProductGrid key={i} products={section.products} className="mt-block" />
          ),
        )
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

function ProductGrid({ products, className }: { products: Product[]; className: string }) {
  return (
    <ul className={`product-grid ${className}`}>
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

function Pieces({ count }: { count: number }) {
  return (
    <>
      {count} {count === 1 ? "piece" : "pieces"}
    </>
  );
}
