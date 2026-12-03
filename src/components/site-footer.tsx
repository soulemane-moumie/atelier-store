import Link from "next/link";

const columns = [
  {
    title: "Client services",
    links: [
      { label: "Contact us", href: "/client-services" },
      { label: "Shipping", href: "/client-services/shipping" },
      { label: "Returns & exchanges", href: "/client-services/returns" },
      { label: "Book an appointment", href: "/appointments" },
    ],
  },
  {
    title: "The company",
    links: [
      { label: "About Atelier", href: "/about" },
      { label: "Craftsmanship", href: "/about/craft" },
      { label: "Careers", href: "/careers" },
      { label: "Store locator", href: "/stores" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & conditions", href: "/legal/terms" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Cookie settings", href: "/legal/cookies" },
      { label: "Accessibility", href: "/legal/accessibility" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-surface hairline-t">
      <div className="container-site grid gap-block py-section sm:grid-cols-2 lg:grid-cols-[repeat(3,1fr)_1.5fr]">
        {columns.map((column) => (
          <div key={column.title} className="stack gap-4">
            <p className="eyebrow">{column.title}</p>
            <ul className="stack gap-2 text-body-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-muted">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="stack gap-4">
          <p className="eyebrow">Find us</p>
          <p className="text-body-sm text-muted">
            Visit our boutiques in Florence, Paris, London and New York, or speak with a
            client advisor Monday to Saturday, 9am–8pm.
          </p>
          <ul className="cluster text-body-sm">
            {["Instagram", "Pinterest", "YouTube"].map((network) => (
              <li key={network}>
                <a href="#" className="link-muted">
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-site flex flex-col gap-2 py-6 text-caption text-muted hairline-t sm:flex-row sm:justify-between">
        <p>© 2026 Atelier Store</p>
        <p>United States · English · USD</p>
      </div>
    </footer>
  );
}
