"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

function Ghost({ label, onClick, children, active }: { label: string; onClick: () => void; children: ReactNode; active?: boolean }) {
  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`focus-ring flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10 ${
        active ? "text-gold-soft" : "text-parchment/70 hover:text-parchment"
      }`}
    >
      {children}
    </motion.button>
  );
}

const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function ActionRow({
  listenState,
  onListen,
  onShare,
  onReflect,
  showReflect,
}: {
  listenState: "idle" | "loading" | "playing";
  onListen: () => void;
  onShare: () => void;
  onReflect: () => void;
  showReflect: boolean;
}) {
  return (
    <motion.div layout className="flex items-center justify-center gap-1">
      <Ghost label={listenState === "idle" ? "Listen" : "Stop"} onClick={onListen} active={listenState !== "idle"}>
        {listenState === "loading" ? (
          <motion.svg viewBox="0 0 24 24" className="h-5 w-5" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
            <path d="M12 3a9 9 0 1 0 9 9" {...s} />
          </motion.svg>
        ) : listenState === "playing" ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            {[6, 10, 14, 18].map((x, i) => (
              <motion.rect
                key={x}
                x={x - 1}
                width="2"
                rx="1"
                fill="currentColor"
                animate={{ y: [9, 5, 11, 7, 9], height: [6, 14, 4, 10, 6] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.15 }}
              />
            ))}
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <path d="M11 5 6 9H3v6h3l5 4V5z" {...s} />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" {...s} />
          </svg>
        )}
      </Ghost>
      <Ghost label="Share" onClick={onShare}>
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path d="M12 15V3m0 0L8 7m4-4 4 4" {...s} />
          <path d="M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" {...s} />
        </svg>
      </Ghost>
      <AnimatePresence>
        {showReflect && (
          <Ghost label="Reflect" onClick={onReflect}>
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" {...s} />
              <path d="m13.5 6.5 4 4" {...s} />
            </svg>
          </Ghost>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
