import { ART_SEEDS, type ArtSeed } from "@/data/art-manifest";
import generated from "@/data/art.generated.json";
import type { Topic } from "@/data/verses";

export type Art = Omit<ArtSeed, "query" | "must"> & {
  src: string;
  srcSm: string;
  thumb: string;
  blur: string;
  sourceUrl: string;
  license: string;
};

type Generated = { id: string; file: string; sourceUrl: string; license: string; blur: string };
const genById = new Map((generated as Generated[]).map((g) => [g.id, g]));

/** Only artworks whose image files were actually fetched. */
export const ARTWORKS: Art[] = ART_SEEDS.flatMap((seed) => {
  const g = genById.get(seed.id);
  if (!g) return [];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { query, must, ...rest } = seed;
  return [
    {
      ...rest,
      src: `/art/${seed.id}.webp`,
      srcSm: `/art/${seed.id}-sm.webp`,
      thumb: `/art/${seed.id}-thumb.webp`,
      blur: g.blur,
      sourceUrl: g.sourceUrl,
      license: g.license,
    },
  ];
});

const ART_BY_ID = new Map(ARTWORKS.map((a) => [a.id, a]));
export const getArt = (id?: string | null) => (id ? ART_BY_ID.get(id) ?? null : null);

/**
 * Choose art relevant to a verse: prefer same book, then shared topic,
 * otherwise anything. Never repeats `previousId` when alternatives exist.
 */
export function pickArt(
  { book, topics }: { book: string; topics: Topic[] },
  previousId?: string | null,
  rand: () => number = Math.random,
  pool: Art[] = ARTWORKS,
): Art | null {
  if (pool.length === 0) return null;
  const notPrev = pool.length > 1 ? pool.filter((a) => a.id !== previousId) : pool;
  const byBook = notPrev.filter((a) => a.books.includes(book));
  const byTopic = notPrev.filter((a) => a.themes.some((t) => topics.includes(t)));
  // Weighted: relevant art most of the time, occasional surprise for variety.
  const roll = rand();
  const candidates =
    byBook.length && roll < 0.6 ? byBook : byTopic.length && roll < 0.85 ? byTopic : notPrev;
  return candidates[Math.floor(rand() * candidates.length)];
}
