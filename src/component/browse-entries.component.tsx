"use client";

import { useMemo } from "react";
import Link from "next/link";
import { DictionaryEntryCompact, DictionaryEntry } from "@/components/dictionary-entry-clean";
import dataService from "@/services/dataService";

interface BrowseEntriesProps {
  currentWords: string[];
}

export default function BrowseEntries({ currentWords }: BrowseEntriesProps) {
  const entries: DictionaryEntry[] = useMemo(
    () =>
      currentWords
        .map((word: string) => {
          const details = dataService.getWordDetails(word);
          return details ? (Array.isArray(details) ? details[0] : details) : { word, meanings: [] };
        })
        .filter(Boolean) as DictionaryEntry[],
    [currentWords],
  );

  return (
    <div className="space-y-4">
      {entries.map((entry: DictionaryEntry, index: number) => (
        <Link
          key={`${entry.word}-${index}`}
          prefetch={false}
          href={`/word/${encodeURIComponent(entry.word)}`}
          className="block p-4 bg-[var(--color-background)] dark:bg-[var(--color-surface)] rounded-lg shadow-[var(--shadow-card)] hover:shadow-md transition-shadow duration-200 border border-[var(--color-border)] hover:border-[var(--color-primary)]"
          title={`View full definition of "${entry.word}"`}
        >
          <DictionaryEntryCompact entry={entry} />
        </Link>
      ))}
    </div>
  );
}
