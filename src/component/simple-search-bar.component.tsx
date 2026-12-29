"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import SvgIcon from "@/component/icons/svg-icon";

interface SimpleSearchBarProps {
  placeholder?: string;
  className?: string;
  initialQuery?: string;
  variant?: "default" | "hero";
}

export default function SimpleSearchBar({
  placeholder = "Search Shona meanings or get translations.",
  className = "mb-6",
  initialQuery = "",
  variant = "default"
}: SimpleSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // Update local state when initialQuery changes
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    // If input is already focused, trigger search
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?q=${encodeURIComponent(query.trim())}`);
    } else {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle Enter key and iOS "Done" button
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch(e as any);
    }
  };

  return (
    <form onSubmit={handleSearch} className={className} role="search">
      <div className={`theme-input search-field flex ${variant === "hero" ? "search-field-hero" : ""}`}>
        <input
          ref={inputRef}
          type="search"
          aria-label="Search Shona dictionary"
          className="peer w-full min-w-0 bg-transparent outline-none placeholder:text-sm sm:placeholder:text-base text-[var(--color-text)] placeholder:text-[var(--color-placeholder)]"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          enterKeyHint="search"
          required
        />
        <button
          type="submit"
          onClick={handleButtonClick}
          className={
            variant === "hero"
              ? "theme-button-accent flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-3 font-semibold transition-colors sm:px-5"
              : "flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-primary)]"
          }
          title="Search word"
          aria-label="Search word"
        >
          <SvgIcon icon="Search" />
          {variant === "hero" && <span className="hidden sm:inline">Search</span>}
        </button>
      </div>
    </form>
  );
}
