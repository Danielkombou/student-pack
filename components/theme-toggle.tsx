"use client";

import { useRef } from "react";
import { animate } from "framer-motion";

type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "unpack-theme";

const WIPE_DURATION = 0.9; // seconds
const WIPE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const FADE_DURATION = 0.25;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the theme
    // still applies for this page view.
  }
}

// Switches the theme with a soft diagonal wipe: the new theme is revealed from
// the top-left corner toward the bottom-right corner. Uses the View Transitions
// API for the before/after snapshots and Framer Motion to drive the wipe
// progress (--theme-wipe) with smooth easing. Reduced motion gets a short fade.
async function switchTheme(next: Theme) {
  const root = document.documentElement;
  const doc = document as ViewTransitionDocument;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!doc.startViewTransition) {
    applyTheme(next);
    return;
  }

  const mode = reduceMotion ? "fade" : "wipe";
  root.dataset.themeTransition = mode;
  root.style.setProperty("--theme-wipe", "0");

  const transition = doc.startViewTransition(() => applyTheme(next));

  try {
    await transition.ready;
    await animate(0, 1, {
      duration: mode === "wipe" ? WIPE_DURATION : FADE_DURATION,
      ease: mode === "wipe" ? WIPE_EASE : "easeInOut",
      onUpdate: (v) => root.style.setProperty("--theme-wipe", v.toFixed(4)),
    });
    await transition.finished;
  } catch {
    // Transition skipped (e.g. another one started); the theme is still applied.
  } finally {
    delete root.dataset.themeTransition;
    root.style.removeProperty("--theme-wipe");
  }
}

// Reusable light/dark toggle. The icon shown depends on the .dark class via CSS,
// so it is correct on first paint without waiting for hydration.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const busy = useRef(false);

  async function onClick() {
    if (busy.current) return;
    busy.current = true;
    try {
      await switchTheme(currentTheme() === "dark" ? "light" : "dark");
    } finally {
      busy.current = false;
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Toggle light and dark mode"
      title="Toggle light and dark mode"
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:border-white/25 dark:hover:text-white dark:focus-visible:outline-white ${className}`}
    >
      {/* Moon: shown in light mode (click to go dark). */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4 dark:hidden"
      >
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
      {/* Sun: shown in dark mode (click to go light). */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="hidden size-4 dark:block"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    </button>
  );
}
