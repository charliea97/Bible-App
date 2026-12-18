"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { VersePayload } from "@/lib/types";
import { ArtBackdrop } from "./verse-stage/ArtBackdrop";
import { VerseText } from "./verse-stage/VerseText";
import { ArtCredit } from "./verse-stage/ArtCredit";
import { Fums } from "./verse-stage/Fums";

export function SharedVerse({ verse }: { verse: VersePayload }) {
  return (
    <main className="relative flex min-h-dvh flex-col">
      <ArtBackdrop art={verse.art} />
      <Fums fumsId={verse.fumsId} script={verse.fumsScript} />
      <section className="flex flex-1 items-center justify-center px-6 pb-6 pt-24">
        <VerseText text={verse.text} reference={verse.reference} copyright={verse.copyright} />
      </section>
      <motion.div
        className="pb-safe flex justify-center px-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2, duration: 0.9 }}
      >
        <Link
          href="/"
          className="glass focus-ring flex items-center gap-3 rounded-full px-6 py-3.5 font-serif text-lg text-parchment transition hover:text-gold-soft"
        >
          <svg viewBox="0 0 24 32" className="h-5 w-4" aria-hidden>
            <path d="M10 0h4v9h10v4H14v19h-4V13H0V9h10z" fill="#d4a857" />
          </svg>
          Receive a verse for yourself
        </Link>
      </motion.div>
      {verse.art && <ArtCredit art={verse.art} />}
    </main>
  );
}
