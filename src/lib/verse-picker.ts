import { VERSES, type CuratedVerse, type Topic } from "@/data/verses";

/**
 * Pick a curated verse, optionally filtered by topic, avoiding any IDs in
 * `exclude` (recently seen) when possible.
 */
export function pickVerse(
  opts: { topic?: Topic | null; exclude?: Iterable<string> } = {},
  rand: () => number = Math.random,
  pool: CuratedVerse[] = VERSES,
): CuratedVerse {
  const exclude = new Set(opts.exclude ?? []);
  const byTopic = opts.topic ? pool.filter((v) => v.topics.includes(opts.topic!)) : pool;
  const base = byTopic.length ? byTopic : pool;
  const fresh = base.filter((v) => !exclude.has(v.id));
  const candidates = fresh.length ? fresh : base;
  return candidates[Math.floor(rand() * candidates.length)];
}

/** Deterministic pick for a calendar day (Verse of the Day fallback). */
export function verseForDay(day: string, pool: CuratedVerse[] = VERSES): CuratedVerse {
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return pool[Math.abs(h) % pool.length];
}

export function findCurated(id: string) {
  return VERSES.find((v) => v.id === id) ?? null;
}
