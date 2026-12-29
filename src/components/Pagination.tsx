import Link from "next/link";

type Slot = number | "gap";

// Always the same number of slots, so the arrows don't jump around
function pageSlots(current: number, total: number, size: 5 | 7): Slot[] {
  if (total <= size) return Array.from({ length: total }, (_, i) => i + 1);
  const edge = size - 2;
  if (current <= edge - 1) {
    return [...Array.from({ length: edge }, (_, i) => i + 1), "gap", total];
  }
  if (current >= total - edge + 2) {
    return [1, "gap", ...Array.from({ length: edge }, (_, i) => total - edge + 1 + i)];
  }
  const middle = size === 7 ? [current - 1, current, current + 1] : [current];
  return [1, "gap", ...middle, "gap", total];
}

const cell =
  "inline-flex h-10 min-w-9 items-center justify-center rounded-lg px-1.5 text-sm font-medium tabular-nums sm:min-w-10 sm:px-2";
const idle = `${cell} text-[var(--color-muted)] transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-text)]`;

function Arrow({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default function Pagination({
  current,
  total,
  hrefFor,
  summary,
  position,
}: {
  current: number;
  total: number;
  hrefFor: (page: number) => string;
  summary: string;
  position: "top" | "bottom";
}) {
  if (total <= 1) return null;
  // The top controls stay put when used; the bottom ones go back to the start of the list
  const scroll = position === "bottom";

  const step = (page: number, label: string, d: string) =>
    page >= 1 && page <= total ? (
      <Link href={hrefFor(page)} scroll={scroll} prefetch={false} aria-label={label} title={label} className={idle}>
        <Arrow d={d} />
      </Link>
    ) : (
      <span aria-hidden="true" className={`${cell} text-[var(--color-muted)] opacity-40`}>
        <Arrow d={d} />
      </span>
    );

  const numbers = (size: 5 | 7, className: string) => (
    <ol className={`${className} items-center gap-0.5 sm:gap-1`}>
      {pageSlots(current, total, size).map((slot, i) => (
        <li key={i}>
          {slot === "gap" ? (
            <span aria-hidden="true" className="inline-flex w-5 justify-center text-[var(--color-muted)] sm:w-8">…</span>
          ) : (
            <Link
              href={hrefFor(slot)}
              scroll={scroll}
              prefetch={false}
              aria-label={`Page ${slot}`}
              aria-current={slot === current ? "page" : undefined}
              className={slot === current ? `${cell} bg-[var(--color-primary-fill)] text-[var(--color-hero-text)]` : idle}
            >
              {slot}
            </Link>
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <div
      className={
        position === "top"
          ? "mb-4 flex flex-col-reverse items-center gap-2 sm:flex-row sm:justify-between"
          : "mt-8 flex flex-col items-center gap-3"
      }
    >
      {position === "top" && <p className="text-sm text-[var(--color-muted)]">{summary}</p>}
      <nav
        aria-label={position === "top" ? "Pagination, top" : "Pagination, bottom"}
        className={`flex items-center justify-center gap-0.5 sm:gap-1 ${position === "top" ? "sm:-mr-2" : ""}`}
      >
      {step(current - 1, "Previous page", "m15 6-6 6 6 6")}
      {numbers(5, "flex sm:hidden")}
      {numbers(7, "hidden sm:flex")}
      {step(current + 1, "Next page", "m9 6 6 6-6 6")}
      </nav>
      {position === "bottom" && <p className="text-sm text-[var(--color-muted)]">{summary}</p>}
    </div>
  );
}
