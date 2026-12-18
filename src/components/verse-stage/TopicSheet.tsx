"use client";

import { motion } from "motion/react";
import { TOPICS, TOPIC_KEYS, type Topic } from "@/data/verses";
import { Sheet } from "../Sheet";

export function TopicSheet({
  open,
  onClose,
  value,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: Topic | null;
  onChange: (t: Topic | null) => void;
}) {
  const choose = (t: Topic | null) => {
    onChange(t);
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="What is on your heart?">
      <p className="-mt-2 mb-5 text-center text-sm text-parchment-dim">The cross will draw verses for this season.</p>
      <div className="grid grid-cols-2 gap-2.5 pb-2 sm:grid-cols-3">
        <TopicChip active={value === null} onClick={() => choose(null)} label="Anything" blurb="let it surprise you" i={0} />
        {TOPIC_KEYS.map((k, i) => (
          <TopicChip key={k} active={value === k} onClick={() => choose(k)} label={TOPICS[k].label} blurb={TOPICS[k].blurb} i={i + 1} />
        ))}
      </div>
    </Sheet>
  );
}

function TopicChip({ active, onClick, label, blurb, i }: { active: boolean; onClick: () => void; label: string; blurb: string; i: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.03 * i }}
      onClick={onClick}
      aria-pressed={active}
      className={`focus-ring rounded-2xl border px-4 py-3 text-left transition ${
        active ? "border-gold/60 bg-gold/15 text-parchment" : "border-white/10 bg-white/[0.03] text-parchment-dim hover:border-gold/30 hover:text-parchment"
      }`}
    >
      <span className="block font-serif text-lg leading-tight">{label}</span>
      <span className="block text-[0.7rem] opacity-70">{blurb}</span>
    </motion.button>
  );
}
