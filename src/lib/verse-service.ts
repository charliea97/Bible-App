import "server-only";
import { getVerseText, DEFAULT_BIBLE_ID } from "./bible";
import { pickArt, getArt } from "./art";
import { pickVerse, verseForDay, findCurated } from "./verse-picker";
import type { Topic } from "@/data/verses";
import type { VersePayload } from "./types";

export async function randomVerse(opts: {
  topic?: Topic | null;
  bibleId?: string | null;
  exclude?: string[];
  prevArtId?: string | null;
}): Promise<VersePayload> {
  const curated = pickVerse({ topic: opts.topic, exclude: opts.exclude });
  const text = await getVerseText(curated.id, opts.bibleId || DEFAULT_BIBLE_ID);
  return { ...text, art: pickArt(curated, opts.prevArtId) };
}

/** Same verse + art for everyone on a given calendar day. */
export async function dailyVerse(day: string, bibleId?: string | null): Promise<VersePayload> {
  const curated = verseForDay(day);
  const text = await getVerseText(curated.id, bibleId || DEFAULT_BIBLE_ID);
  // Seeded rand so the art is stable for the day too.
  let seed = [...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  return { ...text, art: pickArt(curated, null, rand), isDaily: true };
}

/** Specific verse (share pages, favorites). */
export async function verseById(verseId: string, bibleId?: string | null, artId?: string | null): Promise<VersePayload> {
  const text = await getVerseText(verseId, bibleId || DEFAULT_BIBLE_ID);
  const curated = findCurated(verseId);
  const art = getArt(artId) ?? pickArt(curated ?? { book: verseId.split(".")[0], topics: [] }, null, () => 0.1);
  return { ...text, art };
}
