"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminNavItem = { label: string; href: string };

/**
 * Admin section links: a scrolling row on small screens, a vertical list in
 * the sidebar from lg. The current section is marked with aria-current.
 */
export function AdminNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Admin">
      <ul className="flex gap-6 overflow-x-auto px-gutter pb-4 [scrollbar-width:none] lg:flex-col lg:gap-5 lg:px-8 lg:py-6">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className="eyebrow link-nav whitespace-nowrap text-muted hover:text-ink aria-[current=page]:text-ink"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
