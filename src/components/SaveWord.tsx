"use client";

import Link from "next/link";
import { useSavedWords } from "@/app/hook/use-saved-words.hook";

function BookmarkIcon({ filled, className }: { filled: boolean; className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M6.5 4.75A1.25 1.25 0 0 1 7.75 3.5h8.5a1.25 1.25 0 0 1 1.25 1.25V20.5L12 16.25 6.5 20.5z" />
    </svg>
  );
}

interface SaveWordProps {
  word: string;
  variant?: "icon" | "button";
}

export default function SaveWord({ word, variant = "icon" }: SaveWordProps) {
  const { savedWords, toggleSavedWord } = useSavedWords();
  const isSaved = savedWords.includes(word);
  const props = {
    type: "button" as const,
    onClick: () => toggleSavedWord(word),
    "aria-pressed": isSaved,
    "aria-label": `Save “${word}”`,
    title: isSaved ? "Remove from saved words" : "Save this word",
  };

  if (variant === "button") {
    return (
      <button
        {...props}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3 py-1.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface)]"
      >
        <BookmarkIcon filled={isSaved} className="h-4 w-4 text-[var(--color-primary)]" />
        <span>{isSaved ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      {...props}
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-primary)] transition hover:border-[var(--color-primary)] active:scale-90 motion-reduce:active:scale-100"
    >
      <BookmarkIcon filled={isSaved} className="h-5 w-5" />
    </button>
  );
}

/** Link to the saved words page, shown once something is saved */
export function SavedWordsLink({ className = "" }: { className?: string }) {
  const { savedWords } = useSavedWords();
  if (!savedWords.length) return null;
  return (
    <Link href="/saved" className={`theme-link text-sm font-medium underline underline-offset-[3px] ${className}`}>
      {savedWords.length} saved word{savedWords.length !== 1 ? "s" : ""}
    </Link>
  );
}
