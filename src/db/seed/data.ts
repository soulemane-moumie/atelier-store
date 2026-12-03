// Sample catalog used by `npm run db:seed`. Written in a readable shape
// (whole dollars, category names, size lists); the seed script maps it onto
// the categories / products / product_stock tables.

type Image = { src: string; alt: string };

export type SeedProduct = {
  slug: string;
  name: string;
  /** Category name; its slug is derived from it. */
  category: string;
  /** Whole US dollars. */
  price: number;
  compareAtPrice?: number;
  badge?: "New" | "Exclusive" | "Last pieces";
  colors: number;
  color: string;
  sku: string;
  image: Image;
  details: Image[];
  description: string;
  features: string[];
  composition: string;
  care: string;
  madeIn: string;
  /** In display order. */
  sizes: { label: string; stock: number }[];
};

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

/**
 * A 4:5 close-up of an Unsplash photo, cropped by Unsplash's image CDN around
 * a focal point (x, y in 0–1) at the given zoom. Used for product detail shots.
 */
const closeUp = (id: string, x: number, y: number, zoom: number) =>
  `${unsplash(id)}?fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}&ar=4:5`;

/**
 * The sample catalog, newest first. `scripts/seed.ts` converts it to rows:
 * dollars → cents, `image` + `details` → `images`, `sizes` → product_stock.
 */
export const seedProducts: SeedProduct[] = [
  {
    slug: "fringed-crochet-poncho",
    name: "Fringed Crochet Poncho",
    category: "Knitwear",
    price: 1250,
    badge: "New",
    colors: 2,
    color: "Ivory",
    sku: "AT-KN-1042",
    image: {
      src: unsplash("1434389677669-e08b4cac3105"),
      alt: "Ivory crochet poncho with a fringed hem on a wooden hanger",
    },
    details: [
      { src: closeUp("1434389677669-e08b4cac3105", 0.5, 0.75, 2.2), alt: "Close-up of the knotted cotton fringe along the hem" },
      { src: closeUp("1434389677669-e08b4cac3105", 0.5, 0.35, 2.5), alt: "Close-up of the open crochet stitch at the neckline" },
    ],
    description:
      "An open-stitch poncho crocheted by hand from undyed cotton, finished with a deep knotted fringe. Light enough to layer over knitwear or a slip dress through the change of seasons.",
    features: ["V-neckline", "Hand-knotted fringe hem", "Relaxed, one-piece drape", "Length 68 cm"],
    composition: "100% organic cotton",
    care: "Hand wash cold and dry flat. Do not tumble dry.",
    madeIn: "Italy",
    sizes: [
      { label: "XS/S", stock: 4 },
      { label: "M/L", stock: 6 },
    ],
  },
  {
    slug: "lambskin-biker-jacket",
    name: "Lambskin Biker Jacket",
    category: "Outerwear",
    price: 3400,
    badge: "Exclusive",
    colors: 1,
    color: "Cognac",
    sku: "AT-OW-2210",
    image: {
      // Cropped to the jacket: the full frame shows branded sunglasses.
      src: closeUp("1487222477894-8943e31ef7b2", 0.5, 0.66, 1.45),
      alt: "Man in a cognac lambskin biker jacket over a chambray shirt and knitted tie",
    },
    details: [
      { src: closeUp("1487222477894-8943e31ef7b2", 0.62, 0.55, 2.6), alt: "Close-up of the notched lapel, epaulette and snap fastening" },
      { src: closeUp("1487222477894-8943e31ef7b2", 0.3, 0.75, 2.4), alt: "Close-up of the zipped front and cuff" },
    ],
    description:
      "Our signature biker cut in supple cognac lambskin that softens with every wear. Asymmetric zip, notched lapels and a fitted waist keep the silhouette sharp.",
    features: ["Asymmetric front zip", "Notched lapels with snap fastening", "Three zipped pockets", "Cupro lining"],
    composition: "Lambskin leather. Lining: 100% cupro",
    care: "Specialist leather clean only.",
    madeIn: "Italy",
    sizes: [
      { label: "46", stock: 0 },
      { label: "48", stock: 2 },
      { label: "50", stock: 3 },
      { label: "52", stock: 1 },
      { label: "54", stock: 0 },
    ],
  },
  {
    slug: "washed-silk-bomber",
    name: "Washed Silk Bomber",
    category: "Outerwear",
    price: 2150,
    colors: 3,
    color: "Rust",
    sku: "AT-OW-2234",
    image: {
      src: unsplash("1591047139829-d91aecb6caea"),
      alt: "Rust silk bomber jacket held up on a hanger",
    },
    details: [
      { src: closeUp("1591047139829-d91aecb6caea", 0.5, 0.6, 2.2), alt: "Close-up of the front zip and welt pockets" },
      { src: closeUp("1591047139829-d91aecb6caea", 0.3, 0.85, 2.5), alt: "Close-up of the gathered ribbed cuff" },
    ],
    description:
      "A lightweight bomber in sand-washed silk with a soft, matte hand. Ribbed collar, cuffs and hem give it a relaxed, blouson shape.",
    features: ["Two-way front zip", "Welt pockets", "Ribbed trims", "Unlined"],
    composition: "100% silk",
    care: "Dry clean only.",
    madeIn: "Italy",
    sizes: [
      { label: "XS", stock: 3 },
      { label: "S", stock: 5 },
      { label: "M", stock: 4 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
  },
  {
    slug: "satin-cargo-trousers",
    name: "Satin Cargo Trousers",
    category: "Ready-to-wear",
    price: 980,
    badge: "New",
    colors: 2,
    color: "Blush",
    sku: "AT-RW-3108",
    image: {
      src: unsplash("1594633312681-425c7b97ccd1"),
      alt: "Model wearing blush satin cargo trousers with cuffed ankles",
    },
    details: [
      { src: closeUp("1594633312681-425c7b97ccd1", 0.5, 0.35, 2.2), alt: "Close-up of the patch pockets at the hip" },
      { src: closeUp("1594633312681-425c7b97ccd1", 0.5, 0.85, 2.5), alt: "Close-up of the elasticated ankle cuffs" },
    ],
    description:
      "Utility proportions in fluid duchess satin. High-rise with a relaxed leg that gathers at an elasticated ankle, so they sit as easily with heels as with trainers.",
    features: ["High rise", "Patch pockets", "Elasticated cuffs", "Concealed zip fly"],
    composition: "72% acetate, 28% viscose",
    care: "Dry clean only.",
    madeIn: "Portugal",
    sizes: [
      { label: "34", stock: 2 },
      { label: "36", stock: 6 },
      { label: "38", stock: 5 },
      { label: "40", stock: 3 },
      { label: "42", stock: 2 },
    ],
  },
  {
    slug: "floral-jacquard-pump",
    name: "Floral Jacquard Pump",
    category: "Shoes",
    price: 890,
    compareAtPrice: 1190,
    badge: "Last pieces",
    colors: 1,
    color: "Cobalt floral",
    sku: "AT-SH-4410",
    image: {
      // Cropped to the standing shoe: the floating shoe's insole shows a brand mark.
      src: closeUp("1543163521-1bf539c55dd2", 0.4, 0.72, 1.5),
      alt: "Floral jacquard stiletto pump on a white plinth against a pale blue wall",
    },
    details: [
      { src: closeUp("1543163521-1bf539c55dd2", 0.42, 0.72, 2.4), alt: "Close-up of the stiletto heel" },
      { src: closeUp("1543163521-1bf539c55dd2", 0.3, 0.88, 2.2), alt: "Close-up of the pointed toe and woven floral jacquard" },
    ],
    description:
      "A pointed pump in woven floral jacquard on a slender 100 mm stiletto. Leather lined and cushioned underfoot.",
    features: ["Pointed toe", "100 mm stiletto heel", "Leather lining and sole", "Cushioned insole"],
    composition: "Upper: viscose jacquard. Lining and sole: leather",
    care: "Wipe with a soft dry cloth. Store in the dust bag provided.",
    madeIn: "Italy",
    sizes: [
      { label: "36", stock: 0 },
      { label: "37", stock: 1 },
      { label: "38", stock: 0 },
      { label: "39", stock: 1 },
      { label: "40", stock: 0 },
    ],
  },
  {
    slug: "round-metal-sunglasses",
    name: "Round Metal Sunglasses",
    category: "Accessories",
    price: 460,
    colors: 4,
    color: "Gold / green",
    sku: "AT-AC-5021",
    image: {
      src: unsplash("1511499767150-a48a237f0083"),
      alt: "Round gold-frame sunglasses with dark lenses on a white surface",
    },
    details: [
      { src: closeUp("1511499767150-a48a237f0083", 0.35, 0.5, 2.5), alt: "Close-up of the green mineral-glass lens" },
      { src: closeUp("1511499767150-a48a237f0083", 0.7, 0.5, 2.5), alt: "Close-up of the gold hinge and temple" },
    ],
    description:
      "A slim round frame in gold-plated titanium with green mineral-glass lenses. Adjustable nose pads for an all-day fit.",
    features: ["Gold-plated titanium frame", "Mineral glass lenses", "100% UV protection", "Leather case included"],
    composition: "Titanium, mineral glass",
    care: "Clean with the microfibre cloth provided.",
    madeIn: "Japan",
    sizes: [{ label: "One size", stock: 12 }],
  },
  {
    slug: "crescent-pendant-necklace",
    name: "Crescent Pendant Necklace",
    category: "Jewellery",
    price: 720,
    colors: 1,
    color: "Yellow gold",
    sku: "AT-JW-6103",
    image: {
      // Shifted down so the 4:5 frame keeps the crescent pendant in view.
      src: closeUp("1599643478518-a784e5dc4c8f", 0.5, 0.62, 1),
      alt: "Layered gold necklaces with a crescent pendant",
    },
    details: [
      { src: closeUp("1599643478518-a784e5dc4c8f", 0.5, 0.7, 2), alt: "Close-up of the crescent pendant set with small stones" },
      { src: closeUp("1599643478518-a784e5dc4c8f", 0.4, 0.25, 2.5), alt: "Close-up of the faceted blue stone on the layered chain" },
    ],
    description:
      "A crescent moon set with white topaz, hung from a fine belcher chain in gold vermeil. Designed to be layered.",
    features: ["Gold vermeil", "White topaz stones", "Chain length 45 cm", "Lobster clasp"],
    composition: "18k gold vermeil on sterling silver, white topaz",
    care: "Store separately and avoid contact with perfume and water.",
    madeIn: "Italy",
    sizes: [{ label: "One size", stock: 0 }],
  },
  {
    slug: "sapphire-drop-earrings",
    name: "Sapphire Drop Earrings",
    category: "Jewellery",
    price: 1180,
    badge: "New",
    colors: 1,
    color: "Silver / sapphire",
    sku: "AT-JW-6150",
    image: {
      src: unsplash("1535632066927-ab7c9ab60908"),
      alt: "Crystal drop earrings set with blue stones resting on a leaf",
    },
    details: [
      { src: closeUp("1535632066927-ab7c9ab60908", 0.3, 0.45, 2.2), alt: "Close-up of the baguette crystals framing the blue stone" },
      { src: closeUp("1535632066927-ab7c9ab60908", 0.65, 0.6, 2.2), alt: "Close-up of the second earring against the leaf" },
    ],
    description:
      "Art-deco drops of baguette crystals framing a lab-grown sapphire, set in rhodium-plated silver. A statement for evening.",
    features: ["Lab-grown sapphires", "Hand-set crystals", "Drop length 5 cm", "Post-back fastening"],
    composition: "Rhodium-plated sterling silver, lab-grown sapphire, crystal",
    care: "Polish with a soft cloth. Store in the pouch provided.",
    madeIn: "Italy",
    sizes: [{ label: "One size", stock: 2 }],
  },
];

