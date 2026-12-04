import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Dashboard" };

export default function AdminDashboardPage() {
  return (
    <section aria-labelledby="admin-title" className="container-content px-0">
      <p className="eyebrow text-muted">Overview</p>
      <h1 id="admin-title" className="heading-section mt-4">
        Dashboard
      </h1>
      {/* The access check reads the session per request, so it streams in. */}
      <Suspense fallback={<p className="mt-6 text-body text-muted">Checking your access…</p>}>
        <Welcome />
      </Suspense>
    </section>
  );
}

async function Welcome() {
  const admin = await requireAdmin();
  return <p className="mt-6 text-body">Welcome back, {admin.name}.</p>;
}
