"use client";

import { useEffect } from "react";
import { toggleTheme } from "@/components/theme-toggle";

// True when the event comes from a field where "d" is typed text: an input, a
// textarea, a select, or a contenteditable element (including its children).
function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest("input, textarea, select")) return true;
  const editable = target.closest<HTMLElement>("[contenteditable]");
  if (editable && editable.getAttribute("contenteditable") !== "false") return true;
  return target instanceof HTMLElement && target.isContentEditable;
}

// Global keyboard shortcut: pressing D switches between light and dark with
// the existing diagonal wipe. It listens on window, so it works wherever the
// focus is. It ignores D while typing in a field, when Ctrl, Meta or Alt is
// held (so browser shortcuts such as bookmarking keep working), and key
// repeats while D is held down.
export function ThemeShortcut() {
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "d" && e.key !== "D") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.repeat || e.isComposing || e.defaultPrevented) return;
      if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;
      e.preventDefault();
      void toggleTheme();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  return null;
}
