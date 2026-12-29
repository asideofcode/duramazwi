"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "saved-words";
const NONE: string[] = [];

const listeners = new Set<() => void>();
let raw: string | null = null;
let words: string[] = NONE;

function parse(value: string | null): string[] {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed.filter((w) => typeof w === "string") : NONE;
  } catch {
    return NONE;
  }
}

// Returns the same array until the stored value changes, as useSyncExternalStore needs
function read() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== raw) {
      raw = stored;
      words = parse(stored);
    }
  } catch {
    // Storage unavailable; keep what we have in memory
  }
  return words;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // Other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function toggleSavedWord(word: string) {
  const current = read();
  const isSaved = current.includes(word);
  const next = isSaved ? current.filter((w) => w !== word) : [word, ...current];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    words = next; // Lasts until the page is closed
  }
  listeners.forEach((listener) => listener());
  globalThis.gtag?.("event", isSaved ? "word_unsaved" : "word_saved", { word });
}

/** Words saved in this browser, newest first */
export function useSavedWords() {
  const savedWords = useSyncExternalStore(subscribe, read, () => NONE);
  return { savedWords, toggleSavedWord };
}
