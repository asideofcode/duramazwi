"use client";

import dataService from "@/services/dataService";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";
import Pagination from "@/components/Pagination";
import { DictionaryEntryCompact, DictionaryEntry } from "@/components/dictionary-entry-clean";

export default function ResultsPage(_: {searchQuery: (Promise<string> | string)}) {
  const searchParams = useSearchParams();
  // Get query directly from URL parameters
  const actualQuery = searchParams.get("q") || "";
  
  React.useEffect(() => {
    globalThis.gtag?.("event", "page_view", {
      page_path: window.location.pathname + window.location.search,
    });
  }, [actualQuery]);

  return <SearchResults key={actualQuery} searchQuery={actualQuery} />;
}

const RESULTS_PER_PAGE = 10;

type Groups = Record<"direct" | "startsWith" | "similar", DictionaryEntry[]>;

function ResultList({ entries }: { entries: DictionaryEntry[] }) {
  return (
    <ul className="space-y-4">
      {entries.map((entry, index) => (
        <li key={`${entry.word}-${index}`}>
          <Link
            prefetch={false}
            href={`/word/${encodeURIComponent(entry.word)}`}
            onClick={() => {
              globalThis.gtag?.("event", "word_clicked", { word: entry.word, source: "search_results" });
            }}
            className="block p-4 bg-[var(--color-background)] dark:bg-[var(--color-surface)] rounded-lg shadow-[var(--shadow-card)] hover:shadow-md transition-shadow duration-200 border border-[var(--color-border)] hover:border-[var(--color-primary)]"
          >
            <DictionaryEntryCompact entry={entry} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function SearchResults({ searchQuery }: { searchQuery: string }) {
  const searchParams = useSearchParams();
  const query = searchQuery.trim();
  const { direct, startsWith, similar } = React.useMemo(
    () => dataService.searchGrouped(query) as Groups,
    [query],
  );
  const total = direct.length + startsWith.length + similar.length;

  React.useEffect(() => {
    if (!query) return;
    // Track all searches in database (production only)
    fetch('/api/track-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, resultCount: total })
    }).catch(err => console.error('Failed to track search:', err));

    globalThis.gtag?.("event", "search_performed", {
      search_term: query,
      result_status: total ? "success" : "no_results",
      result_count: total,
    });
  }, [query, total]);

  if (!query) return null;

  const groups = [
    { title: null, entries: direct },
    { title: `Words starting with “${query}”`, entries: startsWith },
    { title: "Similar results", entries: similar },
  ];

  const totalPages = Math.ceil(total / RESULTS_PER_PAGE);
  const requested = parseInt(searchParams.get("page") || "1", 10) || 1;
  const current = Math.max(1, Math.min(requested, totalPages || 1));
  const start = (current - 1) * RESULTS_PER_PAGE;
  const end = Math.min(start + RESULTS_PER_PAGE, total);

  // The part of each group that falls on this page
  let offset = 0;
  const visible = groups
    .map(({ title, entries }) => {
      const from = offset;
      offset += entries.length;
      return { title, entries: entries.slice(Math.max(0, start - from), Math.max(0, end - from)) };
    })
    .filter((group) => group.entries.length > 0);

  const pagination = {
    current,
    total: totalPages,
    summary: `${start + 1}–${end} of ${total}`,
    hrefFor: (page: number) => {
      const params = new URLSearchParams({ q: query });
      if (page > 1) params.set("page", String(page));
      return `/?${params}`;
    },
  };

  const heading = direct.length
    ? `${total} result${total !== 1 ? "s" : ""} for “${query}”`
    : total
      ? `No exact matches for “${query}”`
      : "Search results";

  return (
    <div className="pt-2">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)] break-words min-w-0">
          {heading}
        </h1>
        <Link
          href="/"
          className="nav-icon-button -mr-2"
          aria-label="Clear search"
          title="Clear search and go home"
        >
          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
      </div>

      {total > 0 ? (
        <>
          <Pagination {...pagination} position="top" />
          <div className="space-y-8">
            {visible.map(({ title, entries }) => (
              <section key={title ?? "direct"}>
                {title && (
                  <h2 className="text-xl font-bold mb-4 text-[var(--color-primary)] dark:text-[var(--color-text)] break-words">{title}</h2>
                )}
                <ResultList entries={entries} />
              </section>
            ))}
          </div>
          <Pagination {...pagination} position="bottom" />
        </>
      ) : (
        <div className="flex flex-col items-center gap-1 my-24 text-center">
          <span className="text-lg font-bold theme-text-h1">
            Tineurombo, we couldn't find a meaning for "{query}".
          </span>
          <span className="theme-text-sub1">
            Try checking the spelling or searching for related words.
          </span>
          <Link href="/suggest" className="theme-link mt-3 font-medium underline underline-offset-[3px]">Suggest this word</Link>
        </div>
      )}
    </div>
  );
}
