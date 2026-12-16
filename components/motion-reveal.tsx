"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

// Soft entrance reveals for landing content. Elements carry data-reveal so that
// globals.css can show them without motion when JavaScript is off or the user
// prefers reduced motion.

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]; // ease-out, no overshoot

type Tag = "div" | "p" | "h1";

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const group: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

// Staggers its RevealItem children on mount (hero text and call-to-action).
export function RevealGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={group}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  as = "div",
  children,
  className,
}: {
  as?: Tag;
  children: ReactNode;
  className?: string;
}) {
  const Tag = motion[as];
  return (
    <Tag data-reveal="" className={className} variants={item}>
      {children}
    </Tag>
  );
}

// Fades up once when scrolled into view (feature sections).
export function RevealOnScroll({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
