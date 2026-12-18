import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "./db";
import { getArt } from "./art";
import { getHistory, getStreak } from "./activity";

export type ProfileFavorite = {
  id: number;
  verseId: string;
  bibleId: string;
  reference: string;
  text: string;
  createdAt: string;
  reflectionCount: number;
  art: { id: string; thumb: string; srcSm: string; title: string; focal: string } | null;
};

export async function loadProfile(userId: string, tz: string | null | undefined) {
  const [favRows, streak, history, [userRow]] = await Promise.all([
    db
      .select({
        id: schema.favorite.id,
        verseId: schema.favorite.verseId,
        bibleId: schema.favorite.bibleId,
        reference: schema.favorite.reference,
        text: schema.favorite.text,
        artId: schema.favorite.artId,
        createdAt: schema.favorite.createdAt,
        reflectionCount: sql<number>`(select count(*)::int from ${schema.reflection} r where r.favorite_id = ${schema.favorite.id})`,
      })
      .from(schema.favorite)
      .where(eq(schema.favorite.userId, userId))
      .orderBy(desc(schema.favorite.createdAt)),
    getStreak(userId, tz),
    getHistory(userId, 60),
    db
      .select({ preferredBibleId: schema.user.preferredBibleId, timezone: schema.user.timezone })
      .from(schema.user)
      .where(eq(schema.user.id, userId)),
  ]);

  const favorites: ProfileFavorite[] = favRows.map((f) => {
    const art = getArt(f.artId);
    return {
      id: f.id,
      verseId: f.verseId,
      bibleId: f.bibleId,
      reference: f.reference,
      text: f.text,
      createdAt: f.createdAt.toISOString(),
      reflectionCount: f.reflectionCount,
      art: art ? { id: art.id, thumb: art.thumb, srcSm: art.srcSm, title: art.title, focal: art.focal } : null,
    };
  });

  // Collapse consecutive duplicate views for a cleaner history list.
  const seen = new Set<string>();
  const recent = history
    .filter((h) => (seen.has(h.verseId) ? false : (seen.add(h.verseId), true)))
    .slice(0, 30)
    .map((h) => ({ verseId: h.verseId, bibleId: h.bibleId, reference: h.reference, viewedAt: h.viewedAt.toISOString() }));

  return {
    favorites,
    streak,
    history: recent,
    reflectionTotal: favorites.reduce((n, f) => n + f.reflectionCount, 0),
    preferredBibleId: userRow?.preferredBibleId ?? null,
    timezone: userRow?.timezone ?? tz ?? "UTC",
  };
}

export type ProfileData = Awaited<ReturnType<typeof loadProfile>>;
