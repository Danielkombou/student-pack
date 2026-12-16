"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Subtle dashboard motion. Soft ease-out, no overshoot.

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Offer card: gentle lift and a very slight scale on hover.
export function OfferCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      className={className}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -3,
              scale: 1.01,
              transition: { duration: 0.25, ease: EASE },
            }
      }
      transition={{ duration: 0.3, ease: EASE }}
    >
      {children}
    </motion.article>
  );
}

// Sidebar category item. The highlight is a layer behind the label whose
// opacity eases in and out, so hovering (or selecting, once categories become
// selectable) fades the background smoothly instead of snapping it.
export function SidebarItem({
  children,
  active = false,
  className = "",
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.25, ease: EASE };
  return (
    <motion.span
      className={`relative isolate rounded-md px-3 py-1.5 text-sm transition-colors duration-200 motion-reduce:transition-none ${
        active
          ? "text-neutral-900 dark:text-white"
          : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      } ${className}`}
      initial="rest"
      animate="rest"
      whileHover="hover"
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-md bg-neutral-900/[0.05] dark:bg-white/[0.06]"
        variants={{
          rest: { opacity: active ? 1 : 0 },
          hover: { opacity: 1 },
        }}
        transition={fade}
      />
      {children}
    </motion.span>
  );
}
