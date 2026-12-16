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
