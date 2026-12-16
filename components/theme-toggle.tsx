"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { animate } from "framer-motion";

type Theme = "light" | "dark";
export type ThemeMode = "system" | Theme;

export const THEME_STORAGE_KEY = "unpack-theme";

const MODES: { mode: ThemeMode; label: string }[] = [
  { mode: "system", label: "System" },
  { mode: "light", label: "Light" },
  { mode: "dark", label: "Dark" },
];

const WIPE_DURATION = 0.9; // seconds
const WIPE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const FADE_DURATION = 0.25;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

// The saved mode. "system" and a missing or unknown value mean system.
function storedMode(): ThemeMode {
  try {
    const m = localStorage.getItem(THEME_STORAGE_KEY);
    if (m === "light" || m === "dark") return m;
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
  return "system";
}

function resolveTheme(mode: ThemeMode): Theme {
  if (mode === "system") return darkQuery().matches ? "dark" : "light";
  return mode;
}

function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// Applies a mode: stores it, records it on <html> for the menu icon, and sets
// the resolved light/dark theme on the page.
function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  const theme = resolveTheme(mode);
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  root.dataset.themeMode = mode;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable; the theme still applies for this page view.
  }
}

// Switches to a mode with a soft diagonal wipe when the resolved theme changes:
// the new theme is revealed from the top-left corner toward the bottom-right
// corner. Uses the View Transitions API for the before/after snapshots and
// Framer Motion to drive the wipe progress (--theme-wipe) with smooth easing.
// Reduced motion gets a short fade. If the resolved theme stays the same, the
// mode is applied without animation.
async function switchMode(mode: ThemeMode) {
  const root = document.documentElement;
  const doc = document as ViewTransitionDocument;

  if (resolveTheme(mode) === currentTheme() || !doc.startViewTransition) {
    applyMode(mode);
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const transitionMode = reduceMotion ? "fade" : "wipe";
  root.dataset.themeTransition = transitionMode;
  root.style.setProperty("--theme-wipe", "0");

  const transition = doc.startViewTransition(() => applyMode(mode));

  try {
    await transition.ready;
    await animate(0, 1, {
      duration: transitionMode === "wipe" ? WIPE_DURATION : FADE_DURATION,
      ease: transitionMode === "wipe" ? WIPE_EASE : "easeInOut",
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

// Runs theme changes one at a time so quick selections or OS changes during a
// wipe don't overlap.
let queue: Promise<void> = Promise.resolve();
function enqueue(task: () => Promise<void>) {
  queue = queue.then(task, task);
  return queue;
}

function ModeIcon({ mode }: { mode: ThemeMode }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (mode === "system") {
    return (
      <svg {...common} className="theme-mode-icon size-4" data-mode="system">
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    );
  }
  if (mode === "light") {
    return (
      <svg {...common} className="theme-mode-icon size-4" data-mode="light">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    );
  }
  return (
    <svg {...common} className="theme-mode-icon size-4" data-mode="dark">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

function MenuItemIcon({ mode }: { mode: ThemeMode }) {
  return (
    <span className="inline-flex size-4 items-center justify-center [&>svg]:!block">
      <ModeIcon mode={mode} />
    </span>
  );
}

// Reusable theme menu with three modes: System, Light and Dark. The button icon
// shows the current mode through CSS based on <html data-theme-mode>, so it is
// correct on first paint without waiting for hydration. While the mode is
// System, operating system theme changes are followed live with the same wipe.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

  // Keep <html data-theme-mode> and the saved mode in sync, and follow OS
  // changes while in system mode.
  useEffect(() => {
    const root = document.documentElement;
    const initial = storedMode();
    root.dataset.themeMode = initial;
    // Name the current mode for assistive tech without a hydration mismatch:
    // the server renders the generic "Theme" label.
    const syncLabel = () => {
      const m = root.dataset.themeMode ?? "system";
      const text = "Theme: " + m.charAt(0).toUpperCase() + m.slice(1);
      buttonRef.current?.setAttribute("aria-label", text);
      buttonRef.current?.setAttribute("title", text);
    };
    syncLabel();
    const observer = new MutationObserver(syncLabel);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme-mode"] });

    const mq = darkQuery();
    const onSystemChange = () => {
      if (storedMode() !== "system") return;
      void enqueue(() => switchMode("system"));
    };
    mq.addEventListener("change", onSystemChange);
    return () => {
      mq.removeEventListener("change", onSystemChange);
      observer.disconnect();
    };
  }, []);

  // React resets the server-rendered "Theme" label whenever the button
  // re-renders (e.g. opening the menu), so restore the mode name after renders.
  useEffect(() => {
    const m = document.documentElement.dataset.themeMode ?? "system";
    const text = "Theme: " + m.charAt(0).toUpperCase() + m.slice(1);
    buttonRef.current?.setAttribute("aria-label", text);
    buttonRef.current?.setAttribute("title", text);
  });

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Focus the selected item when the menu opens.
  useEffect(() => {
    if (!open) return;
    const i = Math.max(0, MODES.findIndex((m) => m.mode === storedMode()));
    itemRefs.current[i]?.focus();
  }, [open]);

  function toggleOpen() {
    setMode(storedMode());
    setOpen((o) => !o);
  }

  function choose(next: ThemeMode) {
    setMode(next);
    setOpen(false);
    buttonRef.current?.focus();
    void enqueue(() => switchMode(next));
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleOpen}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setMode(storedMode());
            setOpen(true);
          }
        }}
        aria-label="Theme"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title="Theme"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:border-white/25 dark:hover:text-white dark:focus-visible:outline-white"
      >
        <ModeIcon mode="system" />
        <ModeIcon mode="light" />
        <ModeIcon mode="dark" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Theme"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-50 mt-2 w-36 rounded-lg border border-neutral-200 bg-white p-1 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)] dark:border-white/10 dark:bg-[#111213] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.7)]"
        >
          {MODES.map(({ mode: m, label: itemLabel }, i) => {
            const checked = mode === m;
            return (
              <button
                key={m}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => choose(m)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors focus:outline-none focus-visible:bg-neutral-900/[0.05] ${
                  checked
                    ? "text-neutral-900 dark:text-white"
                    : "text-neutral-600 hover:bg-neutral-900/[0.04] hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                }`}
              >
                <MenuItemIcon mode={m} />
                <span className="flex-1">{itemLabel}</span>
                {checked && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="size-3.5"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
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
