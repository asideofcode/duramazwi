"use client";

import { useEffect, useState } from "react";
import SvgIcon from "@/component/icons/svg-icon";

interface ChromeShareButtonProps {
  compact?: boolean;
  className?: string;
}

export default function ChromeShareButton({
  compact = false,
  className = "",
}: ChromeShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"copied" | "shared" | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => {
      setFeedback(null);
      setCopied(false);
    }, 2000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setFeedback("copied");
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = document.title || "Shona Dictionary";

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          url: shareUrl,
        });
        setFeedback("shared");
        return;
      } catch (err) {
        // User cancelled or share failed — fall through to copy only on non-abort
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        console.log("Share failed, falling back to copy:", err);
      }
    }

    await handleCopy();
  };

  const label =
    feedback === "copied"
      ? "Link copied!"
      : feedback === "shared"
        ? "Shared"
        : "Share this page";

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleShare}
        className={`inline-flex items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] select-none ${
          compact ? "h-10 w-10 p-2" : "h-10 w-10 p-2 md:h-auto md:w-auto md:px-3 md:py-2"
        }`}
        aria-label={label}
        title={label}
      >
        <SvgIcon
          className={`h-5 w-5 transition-transform duration-200 hover:scale-110 ${
            compact ? "" : "md:h-4 md:w-4"
          }`}
          variant="default"
          icon="Share"
        />
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied!" : ""}
      </span>
      {feedback === "copied" && (
        <span
          className="pointer-events-none absolute top-full right-0 mt-1 whitespace-nowrap rounded-md border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-2 py-1 text-xs font-medium text-[var(--color-primary)] shadow-[var(--shadow-card)]"
          role="status"
        >
          Link copied!
        </span>
      )}
    </div>
  );
}
