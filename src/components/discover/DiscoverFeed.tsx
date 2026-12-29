'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import WordCard, { FeedWord } from './WordCard';
import dataService from '@/services/dataService';

const STORAGE_KEY = 'random-feed';
const WINDOW = 2; // Cards kept mounted either side of the current one

type SavedFeed = { order: string[]; index: number; flipped: boolean };

// Set when leaving for a word page, so Back returns to the same card
let restoreOnReturn = false;

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function lookup(word: string): FeedWord | null {
  return (dataService.getWordDetails(word) as FeedWord[] | null)?.[0] ?? null;
}

function loadFeed(): { words: FeedWord[]; index: number; flipped: boolean } {
  if (restoreOnReturn) {
    try {
      const saved: SavedFeed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (saved) {
        const words = saved.order.map(lookup).filter((w): w is FeedWord => !!w);
        if (words[saved.index]) return { words, index: saved.index, flipped: saved.flipped };
      }
    } catch {
      // Fall through to a fresh feed
    }
  }
  const words = dataService.getAllWords().map(lookup).filter((w: FeedWord | null): w is FeedWord => !!w);
  return { words: shuffle(words), index: 0, flipped: false };
}

export default function DiscoverFeed() {
  const [words, setWords] = useState<FeedWord[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [height, setHeight] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    const feed = loadFeed();
    indexRef.current = feed.index;
    setWords(feed.words);
    setIndex(feed.index);
    setFlipped(new Set(feed.flipped ? [feed.index] : []));
    const timer = setTimeout(() => (restoreOnReturn = false), 0);
    return () => clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setHeight(el.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (scroller.current && height) scroller.current.scrollTop = indexRef.current * height;
  }, [height, words]);

  const goTo = useCallback(
    (target: number) => {
      if (target < 0 || target >= words.length) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scroller.current?.scrollTo({ top: target * height, behavior: reduce ? 'auto' : 'smooth' });
    },
    [height, words.length],
  );

  const flip = useCallback(
    (i: number) => {
      const isFlipped = flipped.has(i);
      setFlipped((prev) => {
        const next = new Set(prev);
        if (isFlipped) next.delete(i);
        else next.add(i);
        return next;
      });
      globalThis.gtag?.('event', 'card_flip', {
        word: words[i].word,
        action: isFlipped ? 'show_word' : 'show_meaning',
      });
    },
    [flipped, words],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || target.closest('input, textarea, select, [role="menu"]')) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(index - 1);
      } else if ((e.key === ' ' || e.key === 'Enter') && !target.closest('a, button') && words[index]) {
        e.preventDefault();
        flip(index);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, flip, index, words]);

  // One card per wheel or trackpad gesture; native snapping ignores small scrolls
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let last = 0;
    let lockedUntil = 0;
    let total = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = Date.now();
      const gap = now - last;
      last = now;
      if (now < lockedUntil) {
        if (gap < 120) lockedUntil = Math.max(lockedUntil, now + 120);
        return;
      }
      if (gap > 200) total = 0;
      total += e.deltaY;
      if (Math.abs(total) < 30) return;
      goTo(indexRef.current + Math.sign(total));
      total = 0;
      lockedUntil = now + 600;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [goTo]);

  const onScroll = () => {
    if (!scroller.current || !height) return;
    const next = Math.round(scroller.current.scrollTop / height);
    if (next !== indexRef.current) {
      indexRef.current = next;
      setIndex(next);
    }
  };

  const remember = () => {
    const saved: SavedFeed = { order: words.map((w) => w.word), index, flipped: flipped.has(index) };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      restoreOnReturn = true;
    } catch {
      // Storage unavailable; the feed will start fresh
    }
  };

  const visible: number[] = [];
  for (let i = Math.max(0, index - WINDOW); i <= Math.min(words.length - 1, index + WINDOW); i++) visible.push(i);

  const control =
    'inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-hover)] disabled:opacity-40 disabled:hover:bg-transparent';

  return (
    <div className="flex h-full flex-col">
      <h1 className="sr-only">Random Shona words</h1>
      <div
        ref={scroller}
        onScroll={onScroll}
        className="relative min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {!words.length && (
          <div className="flex h-full items-center justify-center" role="status">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
            <span className="sr-only">Loading words</span>
          </div>
        )}
        {height > 0 && (
          <div className="relative" style={{ height: words.length * height }}>
            {visible.map((i) => (
              <div
                key={i}
                inert={i !== index}
                className="absolute inset-x-0 flex snap-start snap-always items-center justify-center px-4 py-3 sm:py-5"
                style={{ top: i * height, height }}
              >
                <WordCard word={words[i]} isFlipped={flipped.has(i)} onFlip={() => flip(i)} onOpen={remember} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-center gap-4 pb-4 pt-1">
        <button type="button" className={control} onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous word" title="Previous word">
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 15 6-6 6 6" /></svg>
        </button>
        <p className="w-36 text-center text-sm text-[var(--color-muted)]">
          <span className="md:hidden">Swipe for more words</span>
          <span className="hidden md:inline">Scroll for more words</span>
        </p>
        <button type="button" className={control} onClick={() => goTo(index + 1)} disabled={index >= words.length - 1} aria-label="Next word" title="Next word">
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>
    </div>
  );
}
