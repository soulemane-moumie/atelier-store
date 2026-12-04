import Link from "next/link";
import { navigation } from "@/lib/catalog";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <>
      <p className="bg-ink px-gutter py-2 text-center text-caption uppercase text-paper">
        Complimentary express shipping and returns on all orders
      </p>
      <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur-sm hairline-b">
        {/* 1fr | auto | 1fr keeps the wordmark centred regardless of side widths */}
        <div className="container-site grid h-header grid-cols-[1fr_auto_1fr] items-center lg:h-header-lg">
          <div className="flex items-center">
            <MobileMenu items={navigation} />
          </div>

          <Link
            href="/"
            className="font-display text-title tracking-wide-label uppercase"
            aria-label="Atelier, home"
          >
            Atelier
          </Link>

          <div className="flex items-center justify-end gap-6">
            <Link href="/search" className="eyebrow link-nav hidden md:inline">
              Search
            </Link>
            <Link href="/account" className="eyebrow link-nav hidden md:inline">
              Sign in
            </Link>
            <Link
              href="/bag"
              className="eyebrow link-nav whitespace-nowrap"
              aria-label="Shopping bag, 0 items"
            >
              Bag (0)
            </Link>
          </div>
        </div>

        {/* Desktop categories get their own centred row: seven links do not fit beside the wordmark */}
        <nav aria-label="Primary" className="container-site hidden lg:block">
          <ul className="flex h-header-nav items-center justify-center gap-8 xl:gap-10">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="eyebrow link-nav whitespace-nowrap">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
