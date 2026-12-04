import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ProductCard } from "@/components/product-card";
import { PurchasePanel } from "@/components/purchase-panel";
import { getProductBySlug, getProductSlugs, getRelatedProducts } from "@/db/queries/catalog";
import {
  categoryHref,
  formatPrice,
  stockLabel,
  stockState,
  type Product,
} from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { images: [{ url: `${product.image.src}?w=1200&auto=format`, alt: product.image.alt }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  return (
    <>
      <article className="container-site pt-4 lg:pt-6">
        <Breadcrumbs product={product} />
        <div className="mt-4 grid gap-block lg:mt-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <Gallery product={product} />
          <div className="lg:sticky lg:top-[calc(var(--spacing-header-lg)+var(--spacing-header-nav)+1.5rem)] lg:self-start lg:pb-block">
            <ProductInfo product={product} />
          </div>
        </div>
      </article>
      <Related product={product} />
    </>
  );
}

function Breadcrumbs({ product }: { product: Product }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-caption uppercase text-muted">
        <li>
          <Link href="/" className="link-muted">
            Home
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li>
          <Link href={categoryHref(product.categorySlug)} className="link-muted">
            {product.category}
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className="text-ink">
          {product.name}
        </li>
      </ol>
    </nav>
  );
}

/* ---------------------------------------------------------------------------
   Gallery: swipeable strip below lg (next image peeks in); from lg, a large
   lead image with detail shots in a two-column grid beneath it.
   ------------------------------------------------------------------------ */
function Gallery({ product }: { product: Product }) {
  const images = [product.image, ...product.details];

  return (
    <section aria-label={`${product.name} images`} className="-mx-gutter lg:mx-0">
      <ul
        tabIndex={0}
        aria-label="Product images, scroll horizontally"
        className="flex snap-x snap-mandatory scroll-px-gutter gap-1 overflow-x-auto px-gutter [scrollbar-width:none] lg:grid lg:grid-cols-2 lg:gap-2 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <li
            key={image.src}
            className="w-[85%] shrink-0 snap-start md:w-[60%] lg:w-auto lg:first:col-span-2"
          >
            <div className="media-product">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes={
                  i === 0
                    ? "(min-width: 1024px) 58vw, (min-width: 768px) 60vw, 85vw"
                    : "(min-width: 1024px) 29vw, (min-width: 768px) 60vw, 85vw"
                }
                preload={i === 0}
                loading={i > 0 && i < 2 ? "eager" : undefined}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 px-gutter text-caption uppercase text-muted lg:hidden">
        {images.length} images · swipe to view
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Product information column.
   ------------------------------------------------------------------------ */
function ProductInfo({ product }: { product: Product }) {
  const state = stockState(product);
  const onSale = product.compareAtPrice !== undefined;

  return (
    <div className="stack gap-6">
      <div className="stack gap-3">
        <div className="flex items-center justify-between gap-4">
          <Link href={categoryHref(product.categorySlug)} className="eyebrow link-muted">
            {product.category}
          </Link>
          {product.badge && (
            <span className="hairline px-2 py-1 text-caption uppercase">{product.badge}</span>
          )}
        </div>
        <h1 className="heading-section">{product.name}</h1>
        <p className="text-lead">
          {onSale ? (
            <>
              <s className="mr-3 text-muted">
                <span className="sr-only">Was </span>
                {formatPrice(product.compareAtPrice!)}
              </s>
              <span className="text-critical">
                <span className="sr-only">now </span>
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            formatPrice(product.price)
          )}
        </p>
        <p className="text-caption text-muted">Duties and taxes included.</p>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 py-5 text-body-sm hairline-t hairline-b">
        <dt className="text-muted">Colour</dt>
        <dd>
          {product.color}
          {product.colors > 1 && (
            <span className="text-muted"> · {product.colors} colours available</span>
          )}
        </dd>
        {product.sizes.length === 1 && (
          <>
            <dt className="text-muted">Size</dt>
            <dd>{product.sizes[0].label}</dd>
          </>
        )}
        <dt className="text-muted">Availability</dt>
        <dd>
          <StockStatus product={product} state={state} />
        </dd>
      </dl>

      <PurchasePanel name={product.name} sizes={product.sizes} />

      <ul className="stack gap-2 text-body-sm text-muted">
        <li>Complimentary express delivery in 2–3 business days</li>
        <li>Free returns and exchanges within 30 days</li>
        <li>Arrives in our signature gift box</li>
      </ul>

      <div className="hairline-t">
        <Disclosure title="Description" defaultOpen>
          <p>{product.description}</p>
        </Disclosure>
        <Disclosure title="Details & composition">
          <ul className="list-disc stack gap-1 pl-5">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <p className="mt-3">{product.composition}</p>
          <p className="mt-1">Made in {product.madeIn}</p>
          <p className="mt-3 text-caption uppercase text-muted">Style {product.sku}</p>
        </Disclosure>
        <Disclosure title="Care">
          <p>{product.care}</p>
          <p className="mt-2">
            Our artisans will repair leather goods and fine jewellery for as long as you own
            them.
          </p>
        </Disclosure>
        <Disclosure title="Shipping & returns">
          <p>
            Orders ship within one business day with complimentary express delivery. Return
            or exchange any unworn piece within 30 days, free of charge.
          </p>
        </Disclosure>
      </div>
    </div>
  );
}

function StockStatus({ product, state }: { product: Product; state: ReturnType<typeof stockState> }) {
  const dot = {
    "in-stock": "bg-success",
    "low-stock": "bg-critical",
    "sold-out": "bg-disabled",
  }[state];

  const remaining = product.sizes.reduce((sum, s) => sum + s.stock, 0);
  const note =
    state === "low-stock"
      ? product.sizes.length === 1
        ? `only ${remaining} left`
        : "only a few pieces left"
      : state === "sold-out"
        ? "join the waiting list below"
        : null;

  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      <span className={state === "sold-out" ? "text-muted" : undefined}>
        {stockLabel[state]}
        {note && <span className="text-muted"> — {note}</span>}
      </span>
    </span>
  );
}

function Disclosure({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group hairline-b">
      <summary className="eyebrow flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden
          className="text-body font-normal transition-transform duration-300 ease-luxe group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-5 text-body-sm text-muted">{children}</div>
    </details>
  );
}

/* ---------------------------------------------------------------------------
   Related products: the same card and grid as the homepage listing.
   ------------------------------------------------------------------------ */
async function Related({ product }: { product: Product }) {
  const related = await getRelatedProducts(product.slug, product.categorySlug);

  return (
    <section aria-labelledby="related-title" className="section container-site mt-section hairline-t">
      <div className="flex items-end justify-between gap-4">
        <div className="stack gap-2">
          <p className="eyebrow text-muted">More to explore</p>
          <h2 id="related-title" className="heading-ui">
            You may also like
          </h2>
        </div>
        <Link href="/new-in" className="link eyebrow shrink-0">
          View all
        </Link>
      </div>
      <ul className="product-grid mt-block">
        {related.map((item) => (
          <li key={item.slug}>
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
