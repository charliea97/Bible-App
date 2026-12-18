"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SPARKS = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2);

export function HeartButton({
  active,
  onToggle,
  disabled,
}: {
  active: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(0);

  const toggle = () => {
    if (disabled) return;
    if (!active) setBurst((b) => b + 1);
    navigator.vibrate?.(active ? 6 : [8, 30, 8]);
    onToggle();
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-label={active ? "Remove from saved verses" : "Save this verse"}
      aria-pressed={active}
      whileTap={reduce ? undefined : { scale: 0.85 }}
      className="focus-ring relative flex h-14 w-14 items-center justify-center rounded-full disabled:opacity-40"
    >
      <span className="glass absolute inset-0 rounded-full" />
      <AnimatePresence>
        {burst > 0 && !reduce && (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial="a" animate="b" exit={{ opacity: 0 }}>
            {SPARKS.map((angle, i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold-soft"
                variants={{
                  a: { x: "-50%", y: "-50%", opacity: 1, scale: 1 },
                  b: {
                    x: `calc(-50% + ${Math.cos(angle) * 34}px)`,
                    y: `calc(-50% + ${Math.sin(angle) * 34 - 10}px)`,
                    opacity: 0,
                    scale: 0.3,
                  },
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.svg
        viewBox="0 0 24 24"
        className="relative h-6 w-6"
        animate={active && !reduce ? { scale: [1, 1.35, 0.95, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.6 }}
        aria-hidden
      >
        <path
          d="M12 20.5s-7.5-4.6-9.6-9.3C.9 7.8 3 4 6.7 4c2.1 0 3.6 1.2 5.3 3.2C13.7 5.2 15.2 4 17.3 4 21 4 23.1 7.8 21.6 11.2 19.5 15.9 12 20.5 12 20.5z"
          fill={active ? "#e07a5f" : "transparent"}
          stroke={active ? "#e07a5f" : "#f3e9d2"}
          strokeWidth="1.6"
          strokeLinejoin="round"
          style={{ transition: "fill .3s, stroke .3s", filter: active ? "drop-shadow(0 0 8px rgba(224,122,95,.6))" : "none" }}
        />
      </motion.svg>
    </motion.button>
  );
}
