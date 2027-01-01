import { Metadata } from "next";
import Link from "next/link";
import WaitlistForm from "@/component/waitlist-form.component";
import { createMetadata } from "@/utils/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createMetadata({
  title: "Coming soon: Shona Dictionary app and keyboard",
  description:
    "Join the waiting list for the Shona Dictionary app and the Shona keyboard for iPhone. We will email you when they are ready.",
  alternates: { canonical: "https://shonadictionary.com/coming-soon" },
});

export default function ComingSoonPage() {
  return (
    <div className="space-y-8 pt-6">
      <section className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-fill)] px-5 py-7 text-[var(--color-hero-text)] shadow-[var(--shadow-soft)] sm:p-10">
        <div
          aria-hidden="true"
          className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-[var(--color-accent)] md:h-32 md:w-32"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-12 w-12 rounded-tr-full bg-[var(--color-danger-fill)]"
        />
        <div className="relative z-10 max-w-2xl">
          <p className="theme-hero-pill mb-4 inline-flex rounded-full px-3 py-1.5 text-sm font-medium">
            Coming soon
          </p>
          <h1 className="max-w-xl text-4xl font-black leading-[1.1] md:text-[3.25rem]">
            The Shona Dictionary app and keyboard
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed sm:text-lg">
            The dictionary on this site is ready to use. The phone app and the
            Shona keyboard for iPhone are still on the way. Leave your email and
            we will write about both when you can download them.
          </p>
        </div>
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)]">
            What is coming
          </h2>
          <ul className="mt-4 space-y-4 text-[var(--color-muted)]">
            <li>
              <p className="font-semibold text-[var(--color-text)]">
                Shona keyboard for iPhone
              </p>
              <p>
                Type Shona with suggestions, swipe, and emoji search in Shona.
                What you type stays on your phone.
              </p>
            </li>
            <li>
              <p className="font-semibold text-[var(--color-text)]">
                Shona Dictionary app
              </p>
              <p>
                Look up Shona and English words on your phone, including the
                daily challenge.
              </p>
            </li>
          </ul>
          <p className="mt-6 text-[var(--color-muted)]">
            Until then,{" "}
            <Link
              href="/"
              className="theme-link font-medium underline underline-offset-[3px]"
            >
              search the dictionary
            </Link>{" "}
            here.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <h2 className="mb-4 text-2xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)]">
            Join the waiting list
          </h2>
          <WaitlistForm />
        </section>
      </div>
    </div>
  );
}
