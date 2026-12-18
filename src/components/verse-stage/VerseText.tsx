"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

function sizeFor(len: number) {
  if (len > 520) return "text-[1.35rem] sm:text-[1.75rem] leading-[1.45]";
  if (len > 340) return "text-[1.55rem] sm:text-[2.1rem] leading-[1.4]";
  if (len > 180) return "text-[1.8rem] sm:text-[2.6rem] leading-[1.35]";
  if (len > 90) return "text-[2.05rem] sm:text-[3.1rem] leading-[1.28]";
  return "text-[2.4rem] sm:text-[3.6rem] leading-[1.2]";
}

export function VerseText({
  text,
  reference,
  copyright,
  label,
}: {
  text: string;
  reference: string;
  copyright?: string;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  // Keep long passages from taking forever to write in.
  const stagger = Math.max(0.018, Math.min(0.07, 2.4 / words.length));
  const wordsDone = 0.35 + words.length * stagger;

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: 0.35 } },
    exit: { opacity: 0, y: -28, filter: "blur(10px)", transition: { duration: 0.55, ease: [0.4, 0, 1, 1] } },
  };
  const word: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 14, filter: "blur(8px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: [0.2, 0.65, 0.3, 0.9] } },
      };

  return (
    <motion.figure
      className="mx-auto flex max-w-3xl flex-col items-center text-center"
      variants={container}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {label && (
        <motion.span
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-night/30 px-3.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-gold-soft backdrop-blur-sm"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.1, duration: 0.8 } }}
        >
          <span className="h-1 w-1 rounded-full bg-gold" /> {label}
        </motion.span>
      )}
      <blockquote className={`text-glow font-serif font-medium italic text-parchment ${sizeFor(text.length)}`}>
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          <motion.span variants={word} className="mr-[0.08em] inline-block text-gold/80">
            “
          </motion.span>
          {words.map((w, i) => (
            <motion.span key={i} variants={word} className="inline-block whitespace-pre">
              {w}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          ))}
          <motion.span variants={word} className="ml-[0.04em] inline-block text-gold/80">
            ”
          </motion.span>
        </span>
      </blockquote>
      <motion.figcaption
        className="mt-6 flex flex-col items-center gap-2"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : wordsDone, duration: 1 } }}
      >
        <span className="flex items-center gap-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold/70" />
          <cite className="font-serif text-xl not-italic tracking-[0.12em] text-gold-soft sm:text-2xl">{reference}</cite>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold/70" />
        </span>
        {copyright && (
          <span className="max-w-md text-[0.62rem] leading-snug tracking-wide text-parchment-dim/55">{copyright}</span>
        )}
      </motion.figcaption>
    </motion.figure>
  );
}
