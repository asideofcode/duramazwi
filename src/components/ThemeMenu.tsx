"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/app/hook/use-theme.hook";
import type { ThemePreference } from "@/app/hook/use-theme.hook";
import SvgIcon from "@/component/icons/svg-icon";

const options: Array<{ value: ThemePreference; label: string }> = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "device", label: "System" },
];

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  if (theme === "device") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return <SvgIcon className="h-5 w-5" variant={theme} icon="LightDark" />;
}

export default function ThemeMenu({ onOpen }: { onOpen?: () => void }) {
  const { isHydrated, themePreference, setThemePreference } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const current = options.find(
    (o) => o.value === (isHydrated ? themePreference : "device"),
  )!;

  useEffect(() => {
    if (!isOpen) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus();

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = Array.from(
        rootRef.current!.querySelectorAll<HTMLButtonElement>(
          '[role="menuitemradio"]',
        ),
      );
      const step = e.key === "ArrowDown" ? 1 : -1;
      const index = items.indexOf(document.activeElement as HTMLButtonElement);
      items[(index + step + items.length) % items.length].focus();
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (!isOpen) onOpen?.();
          setIsOpen(!isOpen);
        }}
        className={`nav-icon-button ${isOpen ? "bg-[var(--color-hover)] text-[var(--color-text)]" : ""}`}
        aria-label={`Theme: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={`Theme: ${current.label}`}
      >
        <ThemeIcon theme={current.value} />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Theme"
          className="absolute right-0 top-full mt-2 w-40 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-1 shadow-[var(--shadow-soft)] dark:bg-[var(--color-surface)]"
        >
          {options.map((option) => {
            const selected = option.value === current.value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setThemePreference(option.value);
                  close();
                }}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-hover)] hover:text-[var(--color-text)] focus-visible:-outline-offset-2 ${
                  selected
                    ? "text-[var(--color-text)]"
                    : "text-[var(--color-muted)]"
                }`}
              >
                <ThemeIcon theme={option.value} />
                <span className="flex-1 text-left">{option.label}</span>
                {selected && (
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--color-primary)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
