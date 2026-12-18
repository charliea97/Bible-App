"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Art } from "@/lib/art";

export function ArtCredit({ art }: { art: Art }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-0 left-0 z-20 p-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 6 }}
            className="glass mb-2 max-w-[16rem] rounded-2xl px-4 py-3 text-xs text-parchment-dim"
          >
            <p className="font-serif text-base italic text-parchment">{art.title}</p>
            <p>
              {art.artist}, {art.year}
            </p>
            <a href={art.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-gold/80 underline-offset-2 hover:underline">
              {art.license} · Wikimedia Commons
            </a>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="About this artwork"
        aria-expanded={open}
        className="focus-ring flex h-8 w-8 items-center justify-center rounded-full font-serif text-sm italic text-parchment/40 transition hover:bg-white/5 hover:text-parchment/80"
      >
        i
      </button>
    </div>
  );
}
