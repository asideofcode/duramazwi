"use client";

import { FormEvent, useState } from "react";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setStatus("error");
        setMessage(result.error || "Could not save your email. Please try again.");
        return;
      }
      setStatus("done");
      setMessage(
        "You are on the list. We will email you about the app and the keyboard when they are ready.",
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Could not save your email. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="waitlist-email"
          className="mb-2 block font-medium text-[var(--color-text)]"
        >
          Email
        </label>
        <input
          id="waitlist-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="theme-input w-full bg-[var(--color-surface-raised)] text-[var(--color-text)] outline-none placeholder:text-[var(--color-placeholder)]"
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="waitlist-company">Company</label>
        <input
          id="waitlist-company"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={status === "saving"}
        className="theme-button-accent rounded-lg px-5 py-2.5 font-semibold transition-colors disabled:cursor-wait disabled:opacity-70"
      >
        {status === "saving" ? "Saving…" : "Join the waiting list"}
      </button>

      <p className="text-sm text-[var(--color-muted)]">
        We will email you about the dictionary app and the iPhone keyboard. This
        address is only used for that.
      </p>

      {message && (
        <p
          role="status"
          className={
            status === "error"
              ? "text-[var(--color-danger)]"
              : "text-[var(--color-primary)]"
          }
        >
          {message}
        </p>
      )}
    </form>
  );
}
