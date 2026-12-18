"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function CrossButton({ onPress, busy }: { onPress: () => void; busy: boolean }) {
  const reduce = useReducedMotion();
  const [bursts, setBursts] = useState<number[]>([]);

  const press = () => {
    if (busy) return;
    const id = Date.now();
    setBursts((b) => [...b, id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1200);
    navigator.vibrate?.(12);
    onPress();
  };

  return (
    <motion.button
      type="button"
      onClick={press}
      aria-label="Receive a new verse"
      aria-busy={busy}
      whileHover={reduce ? undefined : { scale: 1.05 }}
      whileTap={reduce ? undefined : { scale: 0.9 }}
      className="focus-ring group relative flex h-20 w-20 items-center justify-center rounded-full"
    >
      {/* Halo */}
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(212,168,87,0.35)_0%,rgba(212,168,87,0.08)_55%,transparent_72%)] transition group-hover:scale-110" />
      <span className="glass absolute inset-2 rounded-full border-gold/30 shadow-[0_0_40px_rgba(212,168,87,0.25),inset_0_0_20px_rgba(212,168,87,0.12)]" />

      {/* Loading ring */}
      <AnimatePresence>
        {busy && (
          <motion.span
            className="absolute inset-1 rounded-full border border-transparent border-t-gold/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, rotate: 360 }}
            exit={{ opacity: 0 }}
            transition={{ rotate: { repeat: Infinity, duration: 1.1, ease: "linear" }, opacity: { duration: 0.2 } }}
          />
        )}
      </AnimatePresence>

      {/* Light burst on press */}
      <AnimatePresence>
        {bursts.map((id) => (
          <motion.span
            key={id}
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ boxShadow: "0 0 0 2px rgba(232,201,135,0.8), 0 0 60px 20px rgba(232,201,135,0.35)" }}
            initial={{ scale: 0.6, opacity: 0.9 }}
            animate={{ scale: 2.6, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 24 32"
        className="relative h-9 w-7 drop-shadow-[0_0_10px_rgba(232,201,135,0.7)]"
        animate={reduce ? undefined : { filter: ["brightness(1)", "brightness(1.25)", "brightness(1)"] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      >
        <defs>
          <linearGradient id="crossGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6dfa6" />
            <stop offset="0.5" stopColor="#d4a857" />
            <stop offset="1" stopColor="#a97d33" />
          </linearGradient>
        </defs>
        <path d="M10 0h4v9h10v4H14v19h-4V13H0V9h10z" fill="url(#crossGold)" />
      </motion.svg>
    </motion.button>
  );
}
