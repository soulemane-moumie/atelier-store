// Storefront types, pure helpers and editorial page content.
// Product data lives in the database (see src/db/queries/catalog.ts). This file
// stays free of database imports because client components import from it.

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export type Image = { src: string; alt: string };

export type Product = {
  slug: string;
  name: string;
  /** Category display name. */
  category: string;
  categorySlug: string;
  /** Price in US cents. */
  price: number;
  /** Original price in cents when the item is reduced. */
  compareAtPrice?: number;
  badge?: "New" | "Exclusive" | "Last pieces";
  /** Number of colourways available (shown on cards). */
  colors: number;
  /** Colour of this colourway. */
  color: string;
  sku: string;
  /** Primary image, used on cards and first in the gallery. */
  image: Image;
  /** Further gallery images (detail shots). */
  details: Image[];
  description: string;
  features: string[];
  composition: string;
  care: string;
  madeIn: string;
  /** Sizes with units in stock; one-size items have a single entry. */
  sizes: Size[];
};

export type Size = { label: string; stock: number };

export type Collection = {
  slug: string;
  title: string;
  kicker: string;
  href: string;
  image: Image;
};

/** Main menu. Category links must match slugs in the `categories` table. */
export const navigation = [
  { label: "New In", href: "/new-in" },
  { label: "Ready-to-wear", href: "/collections/ready-to-wear" },
  { label: "Outerwear", href: "/collections/outerwear" },
  { label: "Knitwear", href: "/collections/knitwear" },
  { label: "Shoes", href: "/collections/shoes" },
  { label: "Accessories", href: "/collections/accessories" },
  { label: "Jewellery", href: "/collections/jewellery" },
];

export const hero = {
  kicker: "Autumn–Winter 2026",
  title: "Quiet craft, made to last.",
  body: "Tailoring in brushed wool, hand-finished leather and knits spun for the cold season.",
  primary: { label: "Discover the collection", href: "/collections/ready-to-wear" },
  secondary: { label: "Shop new arrivals", href: "/new-in" },
  images: [
    {
      src: unsplash("1485968579580-b6d095142e6e"),
      alt: "Woman in a dark checked overcoat walking down a city street",
    },
    {
      src: unsplash("1524504388940-b1c1722653e1"),
      alt: "Portrait of a woman in a sheer black blouse against a dark backdrop",
    },
  ] satisfies Image[],
};

/** Homepage collection tiles; each links to a category page. */
export const collections: Collection[] = [
  {
    slug: "ready-to-wear",
    title: "Ready-to-wear",
    kicker: "Tailoring & separates",
    href: "/collections/ready-to-wear",
    image: {
      src: unsplash("1539109136881-3be0616acf4b"),
      alt: "Woman in a pale blue wool coat in a cathedral square",
    },
  },
  {
    slug: "outerwear",
    title: "Outerwear",
    kicker: "Coats & jackets",
    href: "/collections/outerwear",
    image: {
      src: unsplash("1483985988355-763728e1935b"),
      alt: "Woman in a burgundy wool coat and sunglasses carrying shopping bags",
    },
  },
  {
    slug: "shoes",
    title: "Shoes",
    kicker: "Heels & sneakers",
    href: "/collections/shoes",
    image: {
      src: unsplash("1560769629-975ec94e6a86"),
      alt: "Pair of colour-blocked sneakers with red laces on a white plinth",
    },
  },
  {
    slug: "jewellery",
    title: "Jewellery",
    kicker: "Fine pieces",
    href: "/collections/jewellery",
    image: {
      src: unsplash("1611591437281-460bfbe1220a"),
      alt: "Close-up of a rose-gold chain bracelet",
    },
  },
];

export const campaign = {
  kicker: "The Cold Season",
  title: "Layered, textured, unhurried.",
  cta: { label: "Shop outerwear", href: "/collections/outerwear" },
  image: {
    src: unsplash("1520903920243-00d872a2d1c9"),
    alt: "Hands holding a cup of coffee, wrapped in a checked wool scarf and dark coat",
  },
};

export const menFeature = {
  kicker: "Men",
  title: "The soft-shouldered coat.",
  body: "Cut from double-faced camel wool and left unlined, so it falls easily over knitwear and tailoring alike.",
  cta: { label: "Shop outerwear", href: "/collections/outerwear" },
  image: {
    src: unsplash("1552374196-1ab2a1c593e8"),
    alt: "Man seated on a stool in a camel overcoat and cream trousers",
  },
};

export const craftFeature = {
  kicker: "The Atelier",
  title: "Hand-finished in small batches.",
  body: "Each piece passes through the hands of a single artisan, from the first cut to the final stitch, in our workshop outside Florence.",
  cta: { label: "Our craft", href: "/about" },
  image: {
    src: unsplash("1445205170230-053b83016050"),
    alt: "Rail of coats and knitwear in warm light inside the boutique",
  },
};

export const services = [
  {
    title: "Complimentary shipping",
    body: "Free express delivery and returns on every order.",
  },
  {
    title: "Book an appointment",
    body: "Shop with a client advisor in store or by video call.",
  },
  {
    title: "Gift wrapping",
    body: "Every order arrives in our signature box, ready to give.",
  },
  {
    title: "Lifetime repairs",
    body: "Our artisans restore leather goods for as long as you own them.",
  },
];

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Formats a price in cents, e.g. 125000 → "$1,250". */
export const formatPrice = (cents: number) => formatter.format(cents / 100);

export const categoryHref = (categorySlug: string) => `/collections/${categorySlug}`;

/* ---------------------------------------------------------------------------
   Stock
   ------------------------------------------------------------------------ */

/** Units at or below this count are shown as "only N left". */
export const LOW_STOCK_THRESHOLD = 2;

export type StockState = "in-stock" | "low-stock" | "sold-out";

export function stockState(product: Product): StockState {
  const available = product.sizes.filter((s) => s.stock > 0);
  if (available.length === 0) return "sold-out";
  const total = available.reduce((sum, s) => sum + s.stock, 0);
  return total <= 3 || available.every((s) => s.stock <= LOW_STOCK_THRESHOLD)
    ? "low-stock"
    : "in-stock";
}

export const stockLabel: Record<StockState, string> = {
  "in-stock": "In stock",
  "low-stock": "Low stock",
  "sold-out": "Sold out",
};
