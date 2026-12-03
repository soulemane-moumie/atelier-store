import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section container-reading flex flex-col items-center text-center">
      <p className="eyebrow text-muted">Error 404</p>
      <h1 className="heading-section mt-4">This page could not be found.</h1>
      <p className="mt-4 text-body text-muted">
        The piece or page you are looking for may have moved or is no longer available.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link href="/new-in" className="btn btn-secondary">
          Shop new arrivals
        </Link>
      </div>
    </section>
  );
}
