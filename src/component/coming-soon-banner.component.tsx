"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "coming-soon-banner-dismissed";

export default function ComingSoonBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    localStorage.removeItem(STORAGE_KEY);
    setVisible(sessionStorage.getItem(STORAGE_KEY) !== "1");
  }, []);

  if (!visible || pathname === "/coming-soon") return null;

  return (
    <div className="px-4 pt-3 pb-5">
      <div className="mx-auto flex max-w-4xl items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 sm:items-center sm:px-5">
        <p className="flex-1 text-sm leading-snug text-[var(--color-text)] sm:text-base">
          <span className="mr-2 inline-flex items-center gap-1 align-middle [font-family:'Apple_Color_Emoji','Segoe_UI_Emoji',sans-serif]" aria-hidden="true">
            <span>📱</span>
            <span>⌨️</span>
          </span>
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Coming soon
          </span>
          The dictionary app and the iPhone keyboard.{" "}
          <Link
            href="/coming-soon"
            className="theme-link whitespace-nowrap font-semibold underline underline-offset-[3px]"
          >
            Join the waiting list
          </Link>
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem(STORAGE_KEY, "1");
            setVisible(false);
          }}
          className="shrink-0 rounded-lg px-2 py-1 text-sm text-[var(--color-muted)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-text)]"
          aria-label="Dismiss coming soon banner"
        >
          Close
        </button>
      </div>
    </div>
  );
}
