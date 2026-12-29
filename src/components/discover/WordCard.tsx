"use client";

import { useRef } from "react";
import Link from "next/link";
import { infinitive, isVerbMeaning } from "@/utils/wordForms";

export interface FeedWord {
  word: string;
  meanings?: Array<{
    partOfSpeech?: string;
    definitions?: Array<{
      definition: string;
      examples?: Array<{ shona: string; english: string }>;
    }>;
  }>;
}

interface WordCardProps {
  word: FeedWord;
  isFlipped: boolean;
  onFlip: () => void;
  onOpen: () => void;
}

const face =
  "absolute inset-0 flex flex-col items-center overflow-hidden rounded-3xl px-6 pb-3 pt-12 [@media(max-height:680px)]:pb-1 [@media(max-height:680px)]:pt-4 text-center shadow-[var(--shadow-soft)] [backface-visibility:hidden] sm:px-10";
const flipButton =
  "rounded-lg px-3 py-2 text-sm font-medium underline-offset-4 hover:underline";

export default function WordCard({ word, isFlipped, onFlip, onOpen }: WordCardProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);

  const meaning = word.meanings?.[0];
  const first = meaning?.definitions?.[0];
  const example = first?.examples?.[0];
  const partOfSpeech = meaning?.partOfSpeech;
  const totalMeanings = word.meanings?.reduce((n, m) => n + (m.definitions?.length || 0), 0) || 0;
  const displayWord = meaning && isVerbMeaning(meaning) ? infinitive(word.word) : word.word;
  const longest = Math.max(...displayWord.split(/\s+/).map((part) => part.length));
  const size =
    longest > 12
      ? "text-[1.625rem] min-[360px]:text-3xl sm:text-5xl"
      : longest > 11 || displayWord.length > 16
      ? "text-3xl sm:text-5xl"
      : longest > 8
        ? "text-4xl sm:text-5xl"
        : "text-5xl sm:text-6xl";

  const flip = (e: React.MouseEvent) => {
    const fromKeyboard = e.detail === 0 && (e.target as HTMLElement).closest("button");
    onFlip();
    if (fromKeyboard) {
      requestAnimationFrame(() => (isFlipped ? frontButton : backButton).current?.focus({ preventScroll: true }));
    }
  };

  return (
    <div className="h-full max-h-[34rem] w-full max-w-xl select-none [perspective:1200px]">
      <div
        className="relative h-full w-full cursor-pointer touch-pan-y transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        onClick={flip}
        onTouchStart={(e) => {
          touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const dx = e.changedTouches[0].clientX - touchStart.current.x;
          const dy = e.changedTouches[0].clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            e.preventDefault();
            onFlip();
          }
        }}
      >
        <div
          inert={isFlipped}
          className={`${face} bg-[var(--color-primary-fill)] text-[var(--color-hero-text)]`}
        >
          <div aria-hidden="true" className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-[var(--color-accent)] sm:h-24 sm:w-24" />
          <div aria-hidden="true" className="absolute bottom-0 left-0 h-14 w-14 rounded-tr-full bg-[var(--color-danger-fill)]" />
          <div className="relative flex min-h-0 w-full max-w-md flex-1 flex-col items-start justify-center text-left">
            {partOfSpeech && <span className="pos-tag mb-5 px-3 py-0.5 text-sm">{partOfSpeech}</span>}
            <h2 lang="sn" className={`${size} max-w-full break-words font-black leading-tight`}>
              {displayWord}
            </h2>
            {totalMeanings > 1 && (
              <span className="mt-5 rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-semibold text-[#1B1B1B]">
                {totalMeanings} meanings
              </span>
            )}
          </div>
          <button ref={frontButton} type="button" className={`${flipButton} focus-visible:outline-[var(--color-accent)]`}>
            Tap to see meaning
          </button>
        </div>

        <div
          inert={!isFlipped}
          className={`${face} border border-[var(--color-border)] bg-[var(--color-surface-raised)] [transform:rotateY(180deg)] dark:bg-[var(--color-surface)]`}
        >
          <div className="flex min-h-0 w-full max-w-md flex-1 flex-col items-center justify-center">
            <div className="mb-4 [@media(max-height:680px)]:mb-2 flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left">
              <p lang="sn" className="min-w-0 break-words text-2xl font-extrabold text-[var(--color-primary)] dark:text-[var(--color-text)]">
                {displayWord}
              </p>
              {partOfSpeech && <span className="pos-tag px-2.5 py-0.5 text-sm">{partOfSpeech}</span>}
            </div>
            <p className="w-full text-left text-xl [@media(max-height:680px)]:text-lg font-medium leading-snug text-[var(--color-text)] sm:text-2xl">
              {first?.definition || "No meaning available"}
            </p>
            {example && (
              <div className="mt-6 w-full [@media(max-height:680px)]:mt-3 [@media(max-height:680px)]:text-sm border-l-2 border-[var(--color-border)] pl-4 text-left">
                <p lang="sn" className="font-medium italic text-[var(--color-text)]">&quot;{example.shona}&quot;</p>
                <p className="mt-0.5 text-[var(--color-muted)]">&quot;{example.english}&quot;</p>
              </div>
            )}
            <Link
              href={`/word/${encodeURIComponent(word.word)}`}
              prefetch={false}
              onClick={(e) => {
                e.stopPropagation();
                globalThis.gtag?.("event", "word_detail_click", { word: word.word, source: "discover_feed" });
                onOpen();
              }}
              className="theme-button-accent mt-8 [@media(max-height:680px)]:mt-4 inline-flex rounded-lg px-5 py-2.5 font-semibold transition-colors"
            >
              {totalMeanings > 1 ? `See all ${totalMeanings} meanings` : "View full entry"} →
            </Link>
          </div>
          <button ref={backButton} type="button" className={`${flipButton} text-[var(--color-muted)]`}>
            Back to word
          </button>
        </div>
      </div>
    </div>
  );
}
