import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/dal";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <section aria-labelledby="admin-title" className="section container-site">
      <p className="eyebrow text-muted">Atelier admin</p>
      <h1 id="admin-title" className="heading-section mt-4">
        Dashboard
      </h1>
      {/* The session is read per request, so it streams in behind a boundary. */}
      <Suspense fallback={<p className="mt-block text-body text-muted">Checking your access…</p>}>
        <AdminHome />
      </Suspense>
    </section>
  );
}

async function AdminHome() {
  const admin = await requireAdmin();

  return (
    <div className="mt-block flex flex-col gap-6 hairline-t pt-block sm:flex-row sm:items-center sm:justify-between">
      <p className="text-body">
        Signed in as <span className="font-medium">{admin.name}</span>{" "}
        <span className="text-muted">({admin.email})</span>
      </p>
      <SignOutButton />
    </div>
  );
}
