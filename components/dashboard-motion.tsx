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
// opacity eases in and out, so hovering or selecting fades the background
// smoothly instead of snapping it.
export function SidebarItem({
  children,
  active = false,
  className = "",
  onSelect,
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
  onSelect?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.25, ease: EASE };
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={`ps-nav${active ? " ps-active" : ""} ${className}`}
      initial="rest"
      animate={active ? "active" : "rest"}
      whileHover="hover"
    >
      <motion.span
        aria-hidden="true"
        className="ps-nav-highlight"
        variants={{
          rest: { opacity: active ? 1 : 0 },
          active: { opacity: 1 },
          hover: { opacity: 1 },
        }}
        transition={fade}
      />
      {children}
    </motion.button>
  );
}
