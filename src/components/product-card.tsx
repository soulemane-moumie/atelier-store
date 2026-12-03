import Image from "next/image";
import Link from "next/link";
import { formatPrice, stockState, type Product } from "@/lib/catalog";

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw",
}: {
  product: Product;
  sizes?: string;
}) {
  const onSale = product.compareAtPrice !== undefined;
  const soldOut = stockState(product) === "sold-out";
  const badge = soldOut ? "Sold out" : product.badge;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="media-product">
        <Image
          src={product.image.src}
          alt={product.image.alt}
          fill
          sizes={sizes}
          className={`group-hover:scale-[1.03] ${soldOut ? "opacity-60" : ""}`}
        />
        {badge && (
          <span className="absolute left-3 top-3 bg-paper/90 px-2 py-1 text-caption uppercase">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-3 text-body-sm">
        <p className="text-caption uppercase text-muted">{product.category}</p>
        <p className="mt-1 group-hover:underline group-hover:underline-offset-4">
          {product.name}
        </p>
        <p className="mt-0.5">
          {onSale ? (
            <>
              <s className="mr-2 text-muted">
                <span className="sr-only">Was </span>
                {formatPrice(product.compareAtPrice!)}
              </s>
              <span className="text-critical">
                <span className="sr-only">now </span>
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-muted">{formatPrice(product.price)}</span>
          )}
        </p>
        {product.colors > 1 && (
          <p className="mt-0.5 text-caption text-muted">{product.colors} colours</p>
        )}
      </div>
    </Link>
  );
}
