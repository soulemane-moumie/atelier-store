import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <section aria-labelledby="sign-in-title" className="section container-reading">
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-muted">Atelier staff</p>
        <h1 id="sign-in-title" className="heading-section mt-4">
          Sign in
        </h1>
        <p className="mt-4 text-body text-muted">
          Access is by invitation. Ask an existing admin if you need an account.
        </p>
        <SignInForm />
      </div>
    </section>
  );
}
