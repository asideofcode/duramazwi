"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSavedWords } from "@/app/hook/use-saved-words.hook";
import { DictionaryEntry, DictionaryEntryCompact } from "@/components/dictionary-entry-clean";
import SaveWord from "@/components/SaveWord";
import dataService from "@/services/dataService";

export default function SavedClient() {
  const { savedWords } = useSavedWords();
  // Unsaved words stay listed until you leave, so a mistaken tap can be undone
  const [listed, setListed] = useState<string[] | null>(null);

  useEffect(() => {
    setListed((previous) =>
      previous
        ? [...savedWords.filter((word) => !previous.includes(word)), ...previous]
        : savedWords,
    );
  }, [savedWords]);

  const items = (listed ?? []).flatMap((word) => {
    const entries = dataService.getWordDetails(word) as DictionaryEntry[] | null;
    return entries?.length ? [{ word, entries }] : [];
  });

  return (
    <div className="pt-2">
      <h1 className="mb-2 text-3xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)]">
        Saved words
      </h1>
      {items.length > 0 && (
        <>
          <p className="mb-6 text-[var(--color-muted)]">
            Kept in this browser, so they won&apos;t appear on your other devices.
          </p>
          <ul className="space-y-4">
            {items.map(({ word, entries }) => (
              <li
                key={word}
                className="relative flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--color-primary)] dark:bg-[var(--color-surface)]"
              >
                <Link
                  href={`/word/${encodeURIComponent(word)}`}
                  prefetch={false}
                  className="min-w-0 flex-1 space-y-3 after:absolute after:inset-0 after:rounded-lg"
                >
                  {entries.map((entry, index) => (
                    <DictionaryEntryCompact key={index} entry={entry} />
                  ))}
                </Link>
                <SaveWord word={word} />
              </li>
            ))}
          </ul>
        </>
      )}
      {listed && items.length === 0 && (
        <div className="my-20 text-center">
          <p className="text-lg font-bold">No saved words yet</p>
          <p className="mt-1 text-[var(--color-muted)]">
            Tap the bookmark on a word to keep it here.
          </p>
          <Link href="/random" className="theme-link mt-3 inline-block font-medium underline underline-offset-[3px]">
            Find a random word
          </Link>
        </div>
      )}
    </div>
  );
}
