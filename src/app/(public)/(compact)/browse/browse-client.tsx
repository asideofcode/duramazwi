"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import dataService from "@/services/dataService";
import BrowseEntries from "@/component/browse-entries.component";
import InlineIcon from "@/components/InlineIcon";
import Pagination from "@/components/Pagination";
import { SavedWordsLink } from "@/components/SaveWord";

const ENTRIES_PER_PAGE = 10;

function BrowseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = searchParams.get("page") || "1";
  const letter = searchParams.get("letter") || "";
  const requestedPage = parseInt(page, 10) || 1;
  
  // Get all words and filter by letter if specified
  const allWords = dataService.getAllWords();
  const filteredWords = letter 
    ? allWords.filter((word: string) => word.toLowerCase().startsWith(letter.toLowerCase()))
    : allWords;
  
  // Calculate pagination
  const totalEntries = filteredWords.length;
  const totalPages = Math.ceil(totalEntries / ENTRIES_PER_PAGE);
  
  // Clamp the current page to valid bounds
  const currentPage = Math.max(1, Math.min(requestedPage, totalPages || 1));
  
  // Redirect to correct page if URL has invalid page number
  useEffect(() => {
    if (requestedPage !== currentPage) {
      const params = new URLSearchParams(searchParams.toString());
      if (currentPage === 1) {
        params.delete("page");
      } else {
        params.set("page", currentPage.toString());
      }
      const newUrl = `/browse${params.toString() ? `?${params.toString()}` : ''}`;
      router.replace(newUrl);
    }
  }, [requestedPage, currentPage, searchParams, router]);
  
  const startIndex = (currentPage - 1) * ENTRIES_PER_PAGE;
  const endIndex = startIndex + ENTRIES_PER_PAGE;
  const currentWords = filteredWords.slice(startIndex, endIndex);
  
  const pagination = {
    current: currentPage,
    total: totalPages,
    summary: `${startIndex + 1}–${Math.min(endIndex, totalEntries)} of ${totalEntries} entries`,
    hrefFor: (target: number) => {
      const params = new URLSearchParams();
      if (target > 1) params.set("page", String(target));
      if (letter) params.set("letter", letter);
      return params.toString() ? `/browse?${params}` : "/browse";
    },
  };

  // Generate alphabet filter
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)] mb-2">
          Browse Dictionary Entries
        </h1>
        <p className="text-lg text-[var(--color-muted)] mb-2">
          {letter 
            ? `Showing entries starting with "${letter.toUpperCase()}" (${totalEntries} entries)`
            : `Browse all ${totalEntries} dictionary entries`
          }
        </p>
        <SavedWordsLink />
      </div>

      {/* Alphabet Filter */}
      <nav className="mb-8" aria-label="Filter by letter">
        <h2 className="sr-only">Filter entries by letter</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Alphabet filter">
          <Link
            href="/browse"
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              !letter
                ? "bg-[var(--color-primary-fill)] text-[var(--color-hero-text)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-hover)]"
            }`}
            title="Show all dictionary entries"
          >
            All
          </Link>
          {alphabet.map((char) => (
            <Link
              key={char}
              href={`/browse?letter=${char.toLowerCase()}`}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                letter?.toLowerCase() === char.toLowerCase()
                  ? "bg-[var(--color-primary-fill)] text-[var(--color-hero-text)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-hover)]"
              }`}
              title={`Show words starting with "${char}"`}
            >
              {char}
            </Link>
          ))}
        </div>
      </nav>

      <Pagination {...pagination} position="top" />

      {/* Entries List or Empty State */}
      {currentWords.length > 0 ? (
        <BrowseEntries currentWords={currentWords} />
      ) : (
        <div className="flex flex-col my-16 text-center">
          <InlineIcon className="mx-auto mb-4 h-16 w-16 text-[var(--color-primary)]" name="book" />
          <h3 className="text-xl font-semibold text-[var(--color-text)] mb-2">
            {letter 
              ? `No entries starting with "${letter.toUpperCase()}"` 
              : "No entries found"
            }
          </h3>
          <p className="text-[var(--color-muted)] mb-4">
            {letter 
              ? `We don't have any Shona words that start with the letter "${letter.toUpperCase()}" yet.`
              : "No dictionary entries match your current filter."
            }
          </p>
          <p className="text-sm text-[var(--color-muted)]">
            Try selecting a different letter or browse all entries.
          </p>
        </div>
      )}

      <Pagination {...pagination} position="bottom" />
    </div>
  );
}

export default function BrowseClient() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BrowseContent />
    </Suspense>
  );
}
