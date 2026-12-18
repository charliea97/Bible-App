"use client";

import { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Art } from "@/lib/art";
import { Particles } from "./Particles";

/** Deterministic pseudo-random Ken Burns path per artwork. */
function kenBurns(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const dir = h % 4;
  const dx = [-3, 3, -2, 2][dir];
  const dy = [-2, -1, 2, 1][dir];
  return { from: { scale: 1.06, x: "0%", y: "0%" }, to: { scale: 1.2, x: `${dx}%`, y: `${dy}%` } };
}

export function ArtBackdrop({ art, dim = false }: { art: Art | null; dim?: boolean }) {
  const reduce = useReducedMotion();
  const kb = useMemo(() => (art ? kenBurns(art.id) : null), [art]);

  return (
    <div className="grain fixed inset-0 -z-10 overflow-hidden bg-night" aria-hidden>
      {/* Fallback: candlelit gradient when no art is available */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#3a2a1a_0%,#1a1424_45%,#0d0b14_80%)]" />

      <AnimatePresence initial={true}>
        {art && kb && (
          <motion.div
            key={art.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.3 : 1.6, ease: [0.4, 0, 0.2, 1] }}
          >
            <motion.div
              className="absolute inset-[-6%]"
              initial={reduce ? false : kb.from}
              animate={reduce ? undefined : kb.to}
              transition={{ duration: 32, ease: "linear" }}
            >
              <picture>
                <source media="(max-width: 840px)" srcSet={art.srcSm} />
                <img
                  src={art.src}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: art.focal,
                    backgroundImage: `url(${art.blur})`,
                    backgroundSize: "cover",
                    filter: "saturate(0.85) contrast(1.05)",
                  }}
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warm god rays + light motes */}
      <div className="god-rays absolute inset-[-20%]" />
      <Particles />

      {/* Readability: vignette + bottom fade */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: dim ? 1 : 0.88 }}
        transition={{ duration: 0.8 }}
        style={{
          background:
            "radial-gradient(ellipse 120% 90% at 50% 45%, rgba(13,11,20,0.25) 0%, rgba(13,11,20,0.7) 65%, rgba(13,11,20,0.95) 100%), linear-gradient(180deg, rgba(13,11,20,0.55) 0%, rgba(13,11,20,0.15) 30%, rgba(13,11,20,0.35) 60%, rgba(13,11,20,0.92) 100%)",
        }}
      />
    </div>
  );
}
