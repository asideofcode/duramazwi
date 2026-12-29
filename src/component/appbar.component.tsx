"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import SvgIcon from "@/component/icons/svg-icon";
import type { SvgIconButtonProps } from "@/component/icons/svg-icon";
import ChromeShareButton from "@/components/ChromeShareButton";
import ThemeMenu from "@/components/ThemeMenu";

const navItems: Array<{
  href: string;
  label: string;
  shortLabel: string;
  title: string;
  icon: SvgIconButtonProps["icon"];
}> = [
  {
    href: "/browse",
    label: "Browse",
    shortLabel: "Browse",
    title: "Browse all dictionary entries",
    icon: "Book",
  },
  {
    href: "/random",
    label: "Random Word",
    shortLabel: "Random Word",
    title: "Get a random Shona word",
    icon: "Play",
  },
  {
    href: "/challenge/daily",
    label: "Daily Shona Challenge",
    shortLabel: "Daily Challenge",
    title: "Test your Shona skills with daily challenges",
    icon: "Trophy",
  },
  {
    href: "/suggest",
    label: "Suggest",
    shortLabel: "Suggest",
    title: "Suggest a new word for the dictionary",
    icon: "Plus",
  },
];

const AppTitle = "Shona Dictionary";

/**
 * Responsive navigation component with hamburger menu
 */
export default function Appbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPageSearchHidden, setIsPageSearchHidden] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  // Keep the header search open while someone is using it
  const showHeaderSearch = isPageSearchHidden || isSearchActive;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
      const searchElement = document.getElementById("search-bar");
      // Offer search in the header once the page's search box is out of view
      setIsPageSearchHidden(
        searchElement
          ? searchElement.getBoundingClientRect().bottom < 64
          : true,
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    setIsSearchActive(false);
    setQuery("");
  }, [pathname]);

  const activateSearch = () => {
    setIsMobileMenuOpen(false);
    if (!query) {
      const pageInput = document.querySelector<HTMLInputElement>(
        "#search-bar input",
      );
      setQuery(pageInput?.value ?? "");
    }
    setIsSearchActive(true);
  };

  const openMobileSearch = () => {
    // Render and focus within the tap so iOS opens the keyboard
    flushSync(activateSearch);
    searchRef.current?.focus({ preventScroll: true });
    searchRef.current?.select();
  };

  const closeSearch = () => {
    setIsSearchActive(false);
    setQuery("");
    searchRef.current?.blur();
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) {
      searchRef.current?.focus();
      return;
    }
    globalThis.gtag?.("event", "search_requested", { search_term: term });
    closeSearch();
    router.push(`/?q=${encodeURIComponent(term)}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <div
      className={`sticky top-0 z-50 mb-2 border-b bg-default transition-colors duration-200 ${
        isScrolled || isMobileMenuOpen
          ? "border-[var(--color-border)]"
          : "border-transparent"
      }`}
    >
      <nav className="mx-auto max-w-4xl px-4" aria-label="Main navigation">
        <div className="group/bar flex h-16 items-center justify-between gap-2 md:gap-4">
          <Link
            href="/"
            aria-label={`${AppTitle} home`}
            className={`${isSearchActive ? "hidden md:flex" : "flex"} shrink-0 items-center gap-2 whitespace-nowrap max-[359px]:gap-1`}
            title="Go to homepage"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <SvgIcon
              className="h-7 w-7 text-[var(--color-primary)] max-[399px]:group-has-[[data-share]]/bar:hidden sm:h-8 sm:w-8"
              variant="default"
              icon="Book"
            />
            <span className={`text-lg font-bold text-[var(--color-primary)] max-[359px]:text-base sm:text-xl ${showHeaderSearch ? "md:hidden" : ""}`}>
              {AppTitle}
            </span>
          </Link>

          {showHeaderSearch && (
            <form
              role="search"
              onSubmit={submitSearch}
              onBlur={(e) => {
                // On desktop, release the field once focus leaves it
                if (
                  window.matchMedia("(min-width: 768px)").matches &&
                  !e.currentTarget.contains(e.relatedTarget)
                ) {
                  setIsSearchActive(false);
                }
              }}
              className={`${isSearchActive ? "flex" : "hidden md:flex"} min-w-0 flex-1 items-center gap-1`}
            >
              <div className="theme-input flex h-10 min-w-0 flex-1 items-center gap-2 !py-0 pl-3 pr-1 shadow-none">
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => {
                    if (!isSearchActive) activateSearch();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") closeSearch();
                  }}
                  placeholder="Search Shona or English"
                  aria-label="Search Shona dictionary"
                  enterKeyHint="search"
                  className="h-full w-full min-w-0 bg-transparent text-base text-[var(--color-text)] outline-none placeholder:text-[var(--color-placeholder)] md:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="submit"
                  onMouseDown={(e) => e.preventDefault()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-primary)]"
                  aria-label="Search"
                  title="Search"
                >
                  <SvgIcon className="h-5 w-5" variant="default" icon="Search" />
                </button>
              </div>
              <button
                type="button"
                onClick={closeSearch}
                className="nav-icon-button -mr-2 md:hidden"
                aria-label="Close search"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </form>
          )}

          <div
            className={`${isSearchActive ? "hidden md:flex" : "flex"} -mr-2 shrink-0 items-center`}
          >
            {showHeaderSearch && (
              <button
                type="button"
                onClick={openMobileSearch}
                className="nav-icon-button md:hidden"
                aria-label="Open search"
                title="Search"
              >
                <SvgIcon className="h-5 w-5" variant="default" icon="Search" />
              </button>
            )}

            <div className="mr-2 hidden items-center md:flex lg:mr-3">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.title}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-text)] lg:px-3 ${
                      isActive
                        ? "text-[var(--color-text)] after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--color-primary)] lg:after:inset-x-3"
                        : "text-[var(--color-muted)]"
                    }`}
                  >
                    {item.shortLabel}
                  </Link>
                );
              })}
            </div>

            <ChromeShareButton />

            <ThemeMenu onOpen={() => setIsMobileMenuOpen(false)} />

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="nav-icon-button md:hidden"
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <span className="flex h-6 w-6 flex-col justify-center space-y-1">
                <span
                  className={`h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? "translate-y-1.5 rotate-45" : ""}`}
                />
                <span
                  className={`h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? "opacity-0" : ""}`}
                />
                <span
                  className={`h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
                />
              </span>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div id="mobile-menu" className="space-y-1 pb-4 md:hidden">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  title={item.title}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium transition-colors hover:bg-[var(--color-hover)] ${
                    isActive
                      ? "bg-[var(--color-hover)] text-[var(--color-primary)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <SvgIcon
                    className="h-5 w-5"
                    variant="default"
                    icon={item.icon}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );
}
