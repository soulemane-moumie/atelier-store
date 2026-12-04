import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, type AdminNavItem } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getSession } from "@/lib/dal";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Add each admin section here as it is built, so the menu never links to a
// page that doesn't exist.
const sections: AdminNavItem[] = [{ label: "Dashboard", href: "/admin" }];

/**
 * Admin chrome: sidebar (a top row on small screens), a top bar with the
 * signed-in admin, and the page. This layout is NOT the access check: every
 * admin page and server action calls requireAdmin() itself.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="bg-surface hairline-b lg:border-b-0 lg:border-r lg:border-line">
        <div className="lg:sticky lg:top-0">
          <div className="flex h-header items-center gap-3 px-gutter lg:h-header-lg lg:px-8">
            <Link
              href="/admin"
              className="font-display text-title tracking-wide-label uppercase"
              aria-label="Atelier admin, dashboard"
            >
              Atelier
            </Link>
            <span className="eyebrow text-muted">Admin</span>
          </div>
          <AdminNav items={sections} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-header items-center justify-end gap-6 px-gutter hairline-b lg:h-header-lg">
          <Link href="/" className="eyebrow link-nav">
            View store
          </Link>
          {/* The session is read per request, so it streams in. */}
          <Suspense fallback={null}>
            <AdminAccount />
          </Suspense>
        </header>
        <main id="main" className="flex-1 px-gutter py-block">
          {children}
        </main>
      </div>
    </div>
  );
}

async function AdminAccount() {
  const session = await getSession();
  if (!session) return null;

  return (
    <>
      <span className="hidden text-body-sm text-muted md:inline">{session.user.name}</span>
      <SignOutButton />
    </>
  );
}
