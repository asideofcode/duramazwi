import { Suspense } from "react";
import { Metadata } from "next/types";
import SimpleSearchBar from "@/component/simple-search-bar.component";
import ResultsPage from "@/app/ResultsPage";
import Link from "next/link";
import WebsiteStructuredData from "@/component/website-structured-data.component";
import SvgIcon from "@/component/icons/svg-icon";
import SaveWord, { SavedWordsLink } from "@/components/SaveWord";
import { IoLanguage } from "react-icons/io5";
import dataService from "@/services/dataService";
import { createMetadata } from "@/utils/metadata";
import { wordWithInfinitive } from "@/utils/wordForms";

export const dynamic = "force-dynamic"; // Need dynamic for search params

function getTwoHourRandomWord() {
  const words = dataService.getAllWords();

  if (words.length === 0) {
    return null;
  }

  const twoHourBucket = Math.floor(Date.now() / (1000 * 60 * 60 * 2));
  const index = ((twoHourBucket * 2654435761) >>> 0) % words.length;
  const word = words[index];
  const details = dataService.getWordDetails(word);
  const firstEntry = Array.isArray(details) ? details[0] : null;
  const definition = firstEntry?.meanings?.[0]?.definitions?.[0]?.definition;

  return {
    definition: definition || "Explore this Shona word",
    word,
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { q?: string };
}): Promise<Metadata> {
  const { q } = await searchParams;
  const searchQuery = q || "";

  if (searchQuery) {
    // Check if we have results for this search
    const { direct, startsWith, similar } =
      dataService.searchGrouped(searchQuery);
    const searchResults = [...direct, ...startsWith, ...similar];

    if (searchResults && searchResults.length > 0) {
      const firstResult = searchResults[0];
      const formattedWord = wordWithInfinitive(
        firstResult.word,
        firstResult.meanings,
      );

      return createMetadata({
        title: `Search results for "${searchQuery}" - ${formattedWord} | Shona Dictionary`,
        description: `Found ${searchResults.length} result${searchResults.length > 1 ? "s" : ""} for "${searchQuery}". Including ${formattedWord} and more Shona words.`,
        keywords: `${searchQuery}, ${formattedWord}, Shona dictionary search, Shona words, Shona language, Shona definitions`,
      });
    } else {
      return createMetadata({
        title: `No results for "${searchQuery}" | Shona Dictionary`,
        description: `We couldn't find any results for "${searchQuery}". Try checking the spelling or searching for related words.`,
        keywords: `${searchQuery}, Shona dictionary search, Shona words not found`,
      });
    }
  }

  // Default homepage metadata
  return createMetadata({});
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const { q } = await searchParams; // Extract query parameter
  const searchQuery = q || ""; // Extract query parameter

  // Development logging only
  if (process.env.NODE_ENV === "development" && searchQuery) {
    console.log("HomePage searchQuery:", searchQuery);
  }

  const randomHeroWord = getTwoHourRandomWord();

  return (
    <div>
      <WebsiteStructuredData />
      {/* Animated Header - transitions between full hero and compact search */}
      <header
        className={`transition-all duration-500 ease-in-out ${searchQuery ? "py-0 mb-0" : "mb-8"}`}
      >
        {searchQuery ? (
          <div className="mx-auto w-full transition-all duration-500 ease-in-out">
            <div id="search-bar">
              <SimpleSearchBar initialQuery={searchQuery} />
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-fill)] px-5 py-7 text-[var(--color-hero-text)] shadow-[var(--shadow-soft)] sm:p-10 md:pb-12">
            <div
              aria-hidden="true"
              className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-[var(--color-accent)] md:h-32 md:w-32"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-12 w-12 rounded-tr-full bg-[var(--color-danger-fill)]"
            />

            <div className="relative z-10 grid gap-7 md:grid-cols-[minmax(0,1fr)_16rem] md:items-center md:gap-10">
              <div>
                <div className="theme-hero-pill mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium">
                  <span aria-hidden="true">
                    <IoLanguage />
                  </span>
                  <span>English ↔ ChiShona</span>
                </div>
                <h1 className="max-w-sm text-4xl font-black capitalize leading-[1.1] md:text-[3.25rem]">
                  Shona dictionary
                </h1>
                <p className="mt-3 max-w-md text-base leading-relaxed sm:text-lg">
                  Explore the meanings of Shona words or find Shona equivalents
                  for English words.
                </p>
                <div id="search-bar" className="mt-6">
                  <SimpleSearchBar
                    initialQuery={searchQuery}
                    variant="hero"
                    placeholder="Search Shona or English"
                    className=""
                  />
                </div>
              </div>

              {randomHeroWord && (
                <div className="relative rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-5 text-[var(--color-text)] shadow-[var(--shadow-card)] transition-transform duration-300 hover:rotate-0 dark:bg-[var(--color-surface)] md:rotate-[-2deg]">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="relative z-10">
                      <SaveWord word={randomHeroWord.word} />
                    </div>
                    <SavedWordsLink className="relative z-10" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] dark:text-[var(--color-primary)]">
                    Random word
                  </p>
                  <p className="mt-1 break-words text-2xl font-black text-[var(--color-primary)] dark:text-[var(--color-text)] md:text-3xl">
                    {/* The link covers the whole card */}
                    <Link
                      href={`/word/${encodeURIComponent(randomHeroWord.word)}`}
                      className="after:absolute after:inset-0 after:rounded-2xl"
                      title={`View definition of "${randomHeroWord.word}"`}
                    >
                      {randomHeroWord.word}
                    </Link>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[var(--color-muted)] md:line-clamp-3">
                    {randomHeroWord.definition}
                  </p>
                  <p className="mt-3 text-sm font-medium text-[var(--color-accent-text)]">
                    Refreshes every 2 hours
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Separator for search results */}
      {searchQuery && (
        <hr className="h-px my-4 bg-[var(--color-border)] border-0" />
      )}

      {/* Search Results or Welcome Content */}
      {searchQuery ? (
        <Suspense
          fallback={
            <div
              className="flex items-center justify-center py-12"
              role="status"
              aria-label="Loading search results"
            >
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)]"></div>
              <span className="sr-only">Loading search results...</span>
            </div>
          }
        >
          <ResultsPage searchQuery={searchQuery} />
        </Suspense>
      ) : (
        <WelcomeContent />
      )}
    </div>
  );
}

// Sample featured words - you can make this dynamic later
const featuredWords = [
  "adhiresi",
  "aina",
  "aini",
  "aisi",
  "bako",
  "chitima",
  "gumbeze",
  "mweya",
];

// "Train; a series of..." -> "Train"
function getShortMeaning(word: string) {
  const details = dataService.getWordDetails(word);
  const firstEntry = Array.isArray(details) ? details[0] : null;
  const definition: string | undefined =
    firstEntry?.meanings?.[0]?.definitions?.[0]?.definition;
  return definition?.split(/[;,.]/)[0].trim();
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 transition-transform group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 7l5 5m0 0l-5 5m5-5H6"
      />
    </svg>
  );
}

function WelcomeContent() {
  return (
    <div className="space-y-12">
      <Link
        href="/challenge/daily"
        className="group flex flex-col gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-primary)] sm:p-6 md:flex-row md:items-center md:gap-6"
      >
        <div className="flex flex-1 items-start gap-4 sm:items-center sm:gap-5">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-[#1B1B1B] sm:h-14 sm:w-14"
          >
            <SvgIcon className="h-7 w-7 sm:h-8 sm:w-8" icon="Trophy" />
          </span>
          <div>
            <h2 className="text-xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)] sm:text-2xl">
              Daily Shona Challenge
            </h2>
            <p className="mt-1 text-[var(--color-muted)]">
              Test your Shona knowledge today! Take on fun challenges to
              improve your vocabulary. New challenges every day!
            </p>
          </div>
        </div>
        <span className="theme-button-accent inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold transition-colors">
          Start Challenge
          <ArrowIcon />
        </span>
      </Link>

      <Link
        href="/coming-soon"
        className="block rounded-3xl bg-[var(--color-primary-fill)] px-5 py-6 text-[var(--color-hero-text)] shadow-[var(--shadow-soft)] transition-[filter] hover:brightness-110 sm:px-8 sm:py-7"
      >
        <p className="theme-hero-pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium">
          <span aria-hidden="true" className="[font-family:'Apple_Color_Emoji','Segoe_UI_Emoji',sans-serif]">
            📱 ⌨️
          </span>
          Coming soon
        </p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          The dictionary app and iPhone keyboard
        </h2>
        <p className="mt-2 max-w-xl text-[var(--color-hero-text)]/90">
          Leave your email and we will write when they are ready.
        </p>
        <span className="mt-4 inline-flex items-center gap-2 font-semibold underline underline-offset-[3px]">
          Join the waiting list
          <ArrowIcon />
        </span>
      </Link>

      <section
        aria-labelledby="featured-words"
        className="rounded-2xl border border-[var(--color-border)] p-5 sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id="featured-words"
            className="text-2xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)]"
          >
            Featured Words
          </h2>
          <Link
            href="/browse"
            className="theme-link group inline-flex items-center gap-1.5 font-medium"
            title="Browse all dictionary entries"
          >
            Browse all words
            <ArrowIcon />
          </Link>
        </div>
        <ul className="-mx-3 grid grid-cols-2 gap-x-2 gap-y-1 md:grid-cols-4">
          {featuredWords.map((word) => (
            <li key={word}>
              <Link
                href={`/word/${encodeURIComponent(word)}`}
                className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--color-hover)]"
                title={`View definition of "${word}"`}
              >
                <span className="block text-lg font-semibold text-[var(--color-primary)]">
                  {word}
                </span>
                <span className="block truncate text-sm text-[var(--color-muted)]">
                  {getShortMeaning(word)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-dictionary">
        <h2
          id="about-dictionary"
          className="mb-4 text-2xl font-bold text-[var(--color-primary)] dark:text-[var(--color-text)]"
        >
          Explore the Shona Dictionary
        </h2>
        <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-[var(--color-muted)]">
          <p>
            Welcome to our growing repository of words from the rich and
            vibrant Shona lexicon. This project is a community-driven effort to
            document and celebrate the language.
          </p>
          <p>
            Our ambition is to build the most comprehensive dataset of Shona
            words, making it a valuable resource for speakers and learners
            alike.
          </p>
          <p>
            <Link
              href="/suggest"
              className="theme-link font-medium underline underline-offset-[3px]"
              title="Contribute to the dictionary"
            >
              Your suggestions
            </Link>{" "}
            play a vital role in shaping this project. Contribute today and be
            part of the journey!
          </p>
        </div>
      </section>
    </div>
  );
}
