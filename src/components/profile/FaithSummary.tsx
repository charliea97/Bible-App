"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FaithSummaryContent } from "@/lib/db/schema";

type State = {
  summary: FaithSummaryContent | null;
  stale: boolean;
  loading: boolean;
  revealing: boolean;
  error: string | null;
};

function prettyRef(id: string) {
  const [start, end] = id.split("-");
  const [b, c, v] = start.split(".");
  const tail = end ? `–${end.split(".")[2]}` : "";
  return `${b} ${c}:${v}${tail}`;
}

export function FaithSummary({ favoriteCount }: { favoriteCount: number }) {
  const [s, setS] = useState<State>({ summary: null, stale: false, loading: true, revealing: false, error: null });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then((d) => setS((p) => ({ ...p, summary: d.summary ?? null, stale: Boolean(d.stale), loading: false })))
      .catch(() => setS((p) => ({ ...p, loading: false })));
  }, []);

  const reveal = async () => {
    if (s.summary && !s.stale) {
      setShown(true);
      return;
    }
    setS((p) => ({ ...p, revealing: true, error: null }));
    try {
      const res = await fetch("/api/summary", { method: "POST" });
      const d = await res.json();
      if (!res.ok && !d.summary) throw new Error(d.error || "Couldn’t write your summary right now.");
      setS((p) => ({ ...p, summary: d.summary, stale: false, revealing: false, error: res.ok ? null : d.error }));
      setShown(true);
    } catch (e) {
      setS((p) => ({ ...p, revealing: false, error: (e as Error).message }));
    }
  };

  const disabled = favoriteCount === 0 || s.revealing || s.loading;

  return (
    <section className="relative">
      <AnimatePresence mode="wait">
        {!shown || !s.summary ? (
          <motion.div
            key="cta"
            exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
            className="glass relative overflow-hidden rounded-[2rem] px-6 py-9 text-center"
          >
            <div className="god-rays pointer-events-none absolute inset-[-40%] opacity-60" />
            <p className="relative font-serif text-2xl text-parchment sm:text-3xl">Your faith, reflected</p>
            <p className="relative mx-auto mt-2 max-w-sm text-sm text-parchment-dim">
              {favoriteCount === 0
                ? "Save a few verses that speak to you, and a portrait of your journey will appear here."
                : favoriteCount < 3
                  ? "A gentle reflection drawn from the verses you’ve saved. (It deepens as you save more.)"
                  : "A gentle reflection on the shape of your faith, drawn from the verses you’ve saved."}
            </p>
            <motion.button
              whileHover={disabled ? undefined : { scale: 1.03 }}
              whileTap={disabled ? undefined : { scale: 0.97 }}
              onClick={reveal}
              disabled={disabled}
              className="focus-ring relative mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-night shadow-[0_0_40px_rgba(212,168,87,0.35)] transition hover:bg-gold-soft disabled:opacity-40"
            >
              {s.revealing ? (
                <>
                  <motion.span className="h-2 w-2 rounded-full bg-night" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.4 }} />
                  Listening to your verses…
                </>
              ) : s.summary && s.stale ? (
                "Reveal my updated summary"
              ) : (
                "Reveal my faith summary"
              )}
            </motion.button>
            {s.error && <p className="relative mt-3 text-sm text-ember">{s.error}</p>}
          </motion.div>
        ) : (
          <SummaryCard key="card" summary={s.summary} stale={s.stale} onRefresh={reveal} refreshing={s.revealing} />
        )}
      </AnimatePresence>
    </section>
  );
}

function SummaryCard({
  summary,
  stale,
  onRefresh,
  refreshing,
}: {
  summary: FaithSummaryContent;
  stale: boolean;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const paragraphs = summary.summary.split(/\n\s*\n/).filter(Boolean);
  const item = (i: number) => ({
    initial: { opacity: 0, y: 12, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { delay: 0.6 + i * 0.35, duration: 0.9, ease: [0.2, 0.65, 0.3, 0.9] as const },
  });

  return (
    <motion.article
      initial={{ clipPath: "inset(0 0 100% 0 round 2rem)", opacity: 0.4 }}
      animate={{ clipPath: "inset(0 0 0% 0 round 2rem)", opacity: 1 }}
      transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
      className="relative overflow-hidden rounded-[2rem] border border-gold/25 bg-[linear-gradient(170deg,#f6edd8_0%,#ecdfc0_55%,#e2d0a8_100%)] px-6 py-9 text-[#2b2117] shadow-[0_30px_80px_rgba(0,0,0,0.5)] sm:px-10"
    >
      {/* Parchment texture */}
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply [background:radial-gradient(ellipse_at_20%_10%,transparent_40%,rgba(120,80,30,0.18)_100%),radial-gradient(ellipse_at_80%_90%,transparent_40%,rgba(120,80,30,0.2)_100%)]" />
      <div className="relative">
        <motion.p {...item(0)} className="text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-[#8a6326]">
          Your faith summary
        </motion.p>
        <motion.h3 {...item(0.5)} className="mt-3 text-center font-serif text-3xl leading-tight text-[#3a2814] sm:text-4xl">
          {summary.title}
        </motion.h3>
        <motion.div {...item(1)} className="mx-auto my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#a97d33] to-transparent" />
        {paragraphs.map((p, i) => (
          <motion.p key={i} {...item(1.5 + i)} className="mb-4 font-serif text-lg leading-relaxed sm:text-xl">
            {p}
          </motion.p>
        ))}
        <motion.ul {...item(2 + paragraphs.length)} className="my-6 flex flex-wrap justify-center gap-2">
          {summary.themes.map((t) => (
            <li key={t} className="rounded-full border border-[#a97d33]/40 bg-[#a97d33]/10 px-3.5 py-1 text-sm text-[#6b4a1d]">
              {t}
            </li>
          ))}
        </motion.ul>
        <motion.blockquote
          {...item(2.5 + paragraphs.length)}
          className="mx-auto max-w-lg border-l-2 border-[#a97d33]/60 pl-4 font-serif text-lg italic text-[#4a3418]"
        >
          {summary.encouragement}
        </motion.blockquote>
        {summary.suggestedVerseIds.length > 0 && (
          <motion.div {...item(3 + paragraphs.length)} className="mt-8 text-center">
            <p className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-[#8a6326]">For this season</p>
            <div className="flex flex-wrap justify-center gap-2">
              {summary.suggestedVerseIds.map((id) => (
                <Link
                  key={id}
                  href={`/v/${id}`}
                  className="focus-ring rounded-full bg-[#3a2814] px-4 py-2 font-serif text-base text-[#f3e9d2] transition hover:bg-[#5a3e1e]"
                >
                  {prettyRef(id)}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
        {stale && (
          <div className="mt-8 text-center">
            <button onClick={onRefresh} disabled={refreshing} className="focus-ring text-sm text-[#8a6326] underline underline-offset-4 disabled:opacity-50">
              {refreshing ? "Rewriting…" : "You’ve saved new verses — refresh summary"}
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
}
