// Temporary design-system showcase. Replace with the real storefront home page.

const products = [
  { name: "Structured Leather Tote", price: "$2,450", tone: "bg-surface" },
  { name: "Wool Tailored Blazer", price: "$3,100", tone: "bg-surface-strong" },
  { name: "Suede Ankle Boot", price: "$1,290", tone: "bg-surface" },
  { name: "Silk Print Scarf", price: "$540", tone: "bg-surface-strong" },
  { name: "Cashmere Knit Cardigan", price: "$1,850", tone: "bg-surface-strong" },
  { name: "Leather Card Case", price: "$420", tone: "bg-surface" },
  { name: "Canvas Weekend Bag", price: "$2,980", tone: "bg-surface-strong" },
  { name: "Gold-Tone Hoop Earrings", price: "$690", tone: "bg-surface" },
];

const colors = [
  { name: "ink", className: "bg-ink" },
  { name: "paper", className: "bg-paper hairline" },
  { name: "surface", className: "bg-surface" },
  { name: "surface-strong", className: "bg-surface-strong" },
  { name: "line", className: "bg-line" },
  { name: "muted", className: "bg-muted" },
  { name: "disabled", className: "bg-disabled" },
  { name: "critical", className: "bg-critical" },
  { name: "success", className: "bg-success" },
];

const navItems = ["New In", "Women", "Men", "Bags", "Shoes", "Gifts"];

export default function Home() {
  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 bg-paper hairline-b">
        {/* 1fr | auto | 1fr keeps the wordmark centred regardless of side widths */}
        <div className="container-site grid h-header grid-cols-[1fr_auto_1fr] items-center lg:h-header-lg">
          <nav aria-label="Primary" className="hidden gap-8 lg:flex">
            {navItems.map((item, i) => (
              <a
                key={item}
                href="#"
                className="eyebrow link-nav"
                aria-current={i === 0 ? "page" : undefined}
              >
                {item}
              </a>
            ))}
          </nav>
          <button type="button" className="btn-icon lg:hidden" aria-label="Open menu">
            <span aria-hidden className="block h-px w-5 bg-ink shadow-[0_6px_0_var(--color-ink),0_-6px_0_var(--color-ink)]" />
          </button>
          <a href="#" className="font-display text-title tracking-wide-label uppercase">
            Atelier
          </a>
          <div className="flex items-center justify-end gap-6">
            <a href="#" className="eyebrow link-nav hidden md:inline">
              Sign in
            </a>
            <a href="#" className="eyebrow link-nav whitespace-nowrap" aria-label="Shopping bag, 0 items">
              Bag (0)
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero: full-bleed image area with inverse button */}
        <section className="relative flex aspect-editorial items-end bg-ink text-paper md:aspect-hero">
          <div className="container-site stack gap-6 pb-section">
            <p className="eyebrow">Autumn–Winter Collection</p>
            <h1 className="heading-display max-w-3xl">Quiet craft, made to last.</h1>
            <div className="cluster">
              <a href="#" className="btn btn-inverse">
                Discover the collection
              </a>
              <a href="#" className="link eyebrow">
                Watch the film
              </a>
            </div>
          </div>
        </section>

        {/* Product grid */}
        <section className="section container-site stack">
          <div className="flex items-end justify-between gap-4">
            <div className="stack gap-2">
              <p className="eyebrow text-muted">Women</p>
              <h2 className="heading-ui">New arrivals</h2>
            </div>
            <a href="#" className="link eyebrow">
              View all
            </a>
          </div>
          <ul className="product-grid">
            {products.map((p, i) => (
              <li key={p.name}>
                <a href="#" className="group block">
                  <div className={`media-product ${p.tone}`}>
                    {i === 0 && (
                      <span className="absolute left-3 top-3 text-caption uppercase">New</span>
                    )}
                  </div>
                  <div className="mt-3 text-body-sm">
                    <p className="group-hover:underline group-hover:underline-offset-4">{p.name}</p>
                    <p className={i === 2 ? "text-critical" : "text-muted"}>
                      {i === 2 ? (
                        <>
                          <s className="mr-2 text-muted">$1,590</s>
                          {p.price}
                        </>
                      ) : (
                        p.price
                      )}
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Editorial split */}
        <section className="split hairline-t">
          <div className="media-editorial bg-surface-strong" />
          <div className="stack justify-center px-gutter py-section md:px-section">
            <p className="eyebrow text-muted">The Atelier</p>
            <h2 className="heading-section">Hand-finished in small batches.</h2>
            <p className="text-lead max-w-reading text-muted">
              Each piece passes through the hands of a single artisan, from the first cut to
              the final stitch.
            </p>
            <div>
              <a href="#" className="btn btn-secondary">
                Our craft
              </a>
            </div>
          </div>
        </section>

        {/* Design system reference */}
        <section className="section container-content stack hairline-t">
          <h2 className="heading-ui">Design system</h2>

          <div className="stack gap-4">
            <p className="eyebrow text-muted">Typography</p>
            <p className="heading-display">Display</p>
            <p className="heading-section">Section heading</p>
            <p className="heading-ui">UI heading</p>
            <p className="text-lead">Lead — introductory paragraph text.</p>
            <p>Body — the default reading size for descriptions and content.</p>
            <p className="text-body-sm">Body small — product names and prices.</p>
            <p className="eyebrow">Eyebrow label</p>
            <p className="text-caption uppercase">Caption — meta and legal</p>
          </div>

          <div className="stack gap-4 hairline-t pt-block">
            <p className="eyebrow text-muted">Colors</p>
            <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
              {colors.map((c) => (
                <li key={c.name} className="text-caption">
                  <div className={`mb-2 aspect-square ${c.className}`} />
                  {c.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="stack gap-4 hairline-t pt-block">
            <p className="eyebrow text-muted">Buttons</p>
            <div className="cluster">
              <button type="button" className="btn btn-primary">Add to bag</button>
              <button type="button" className="btn btn-secondary">Save to wishlist</button>
              <button type="button" className="btn btn-ghost">Size guide</button>
              <button type="button" className="btn btn-primary btn-sm">Small</button>
              <button type="button" className="btn btn-primary" disabled>Sold out</button>
              <button type="button" className="btn btn-secondary" disabled>Disabled</button>
            </div>
            <div className="max-w-sm">
              <button type="button" className="btn btn-primary w-full">Full-width checkout</button>
            </div>
          </div>

          <div className="stack gap-4 hairline-t pt-block">
            <p className="eyebrow text-muted">Links</p>
            <div className="cluster">
              <a href="#" className="link">Inline link</a>
              <a href="#" className="link-nav eyebrow">Nav link</a>
              <a href="#" className="link-nav eyebrow" aria-current="page">Current page</a>
              <a href="#" className="link-muted">Muted link</a>
            </div>
          </div>

          <div className="stack gap-4 hairline-t pt-block">
            <p className="eyebrow text-muted">Form fields</p>
            <div className="grid max-w-reading gap-4">
              <label className="stack gap-2">
                <span className="eyebrow">Email</span>
                <input className="field" type="email" placeholder="name@example.com" />
              </label>
              <label className="stack gap-2">
                <span className="eyebrow">Postcode</span>
                <input className="field" aria-invalid="true" defaultValue="0000" />
                <span className="text-caption text-critical">Enter a valid postcode.</span>
              </label>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface hairline-t">
        <div className="container-site grid gap-block py-section sm:grid-cols-2 lg:grid-cols-4">
          {["Client services", "The company", "Legal", "Newsletter"].map((title) => (
            <div key={title} className="stack gap-4">
              <p className="eyebrow">{title}</p>
              <ul className="stack gap-2 text-body-sm">
                {["Contact us", "Shipping", "Returns"].map((l) => (
                  <li key={l}>
                    <a href="#" className="link-muted">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="container-site hairline-t py-6 text-caption text-muted">
          © 2026 Atelier Store
        </div>
      </footer>
    </>
  );
}
