"use client";

import Link from "next/link";
import { useRef } from "react";

type NavItem = { label: string; href: string };

/**
 * Full-height navigation drawer for small screens, built on the native
 * Popover API: the browser handles open/close, Esc and light-dismiss.
 * Links close it explicitly because client-side navigation keeps the
 * layout (and so the open popover) mounted.
 */
export function MobileMenu({ items }: { items: NavItem[] }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = () => panel.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="mobile-menu"
        className="btn-icon -ml-3 lg:hidden"
        aria-label="Open menu"
      >
        <span
          aria-hidden
          className="block h-px w-5 bg-ink shadow-[0_6px_0_var(--color-ink),0_-6px_0_var(--color-ink)]"
        />
      </button>

      <div
        ref={panel}
        id="mobile-menu"
        popover="auto"
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-sm bg-paper p-0 text-ink backdrop:bg-overlay"
      >
        <div className="flex h-header items-center justify-between px-gutter hairline-b">
          <span className="eyebrow">Menu</span>
          <button
            type="button"
            popoverTarget="mobile-menu"
            popoverTargetAction="hide"
            className="btn-icon -mr-3 text-lead"
            aria-label="Close menu"
          >
            <span aria-hidden>✕</span>
          </button>
        </div>
        <nav aria-label="Mobile" className="px-gutter py-block">
          <ul className="stack gap-0">
            {items.map((item) => (
              <li key={item.href} className="hairline-b">
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex items-center justify-between py-5 font-display text-title"
                >
                  {item.label}
                  <span aria-hidden className="text-body text-muted">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-block stack gap-4 text-body-sm">
            <li>
              <Link href="/account" onClick={close} className="link-muted">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/stores" onClick={close} className="link-muted">
                Store locator
              </Link>
            </li>
            <li>
              <Link href="/client-services" onClick={close} className="link-muted">
                Client services
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
