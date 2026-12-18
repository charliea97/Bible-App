import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { generateFaithSummary, SUMMARY_MODEL } from "@/lib/openai";
import { favoritesHash } from "@/lib/summary-hash";
import { handleError, jsonError } from "@/lib/http";

const DAILY_LIMIT = 5;

async function loadFavorites(userId: string) {
  return db
    .select({
      id: schema.favorite.id,
      verseId: schema.favorite.verseId,
      bibleId: schema.favorite.bibleId,
      reference: schema.favorite.reference,
      text: schema.favorite.text,
    })
    .from(schema.favorite)
    .where(eq(schema.favorite.userId, userId))
    .orderBy(desc(schema.favorite.createdAt));
}

async function loadCached(userId: string) {
  const [row] = await db.select().from(schema.faithSummary).where(eq(schema.faithSummary.userId, userId));
  return row ?? null;
}

/** Current cached summary, plus whether favorites changed since it was written. */
export async function GET() {
  try {
    const user = await requireUser();
    const [favs, cached] = await Promise.all([loadFavorites(user.id), loadCached(user.id)]);
    const hash = favoritesHash(favs.map((f) => `${f.bibleId}:${f.verseId}`));
    return Response.json({
      summary: cached?.content ?? null,
      createdAt: cached?.createdAt ?? null,
      stale: cached ? cached.favoritesHash !== hash : false,
      favoriteCount: favs.length,
    });
  } catch (e) {
    return handleError(e);
  }
}

export async function POST() {
  try {
    const user = await requireUser();
    const [favs, cached] = await Promise.all([loadFavorites(user.id), loadCached(user.id)]);
    if (favs.length === 0) return jsonError("Save at least one verse to reveal your summary.", 400);

    const hash = favoritesHash(favs.map((f) => `${f.bibleId}:${f.verseId}`));
    if (cached && cached.favoritesHash === hash) {
      return Response.json({ summary: cached.content, createdAt: cached.createdAt, cached: true });
    }

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.summaryGeneration)
      .where(
        and(
          eq(schema.summaryGeneration.userId, user.id),
          gt(schema.summaryGeneration.createdAt, new Date(Date.now() - 86_400_000)),
        ),
      );
    if (count >= DAILY_LIMIT) {
      return Response.json(
        { error: "You've reflected a lot today — come back tomorrow for a fresh summary.", summary: cached?.content ?? null },
        { status: 429 },
      );
    }

    const reflections = await db
      .select({ body: schema.reflection.body, reference: schema.favorite.reference })
      .from(schema.reflection)
      .innerJoin(schema.favorite, eq(schema.reflection.favoriteId, schema.favorite.id))
      .where(eq(schema.reflection.userId, user.id))
      .orderBy(desc(schema.reflection.createdAt))
      .limit(15);

    await db.insert(schema.summaryGeneration).values({ userId: user.id });
    const content = await generateFaithSummary({ name: user.name, favorites: favs, reflections });

    const createdAt = new Date();
    await db
      .insert(schema.faithSummary)
      .values({ userId: user.id, favoritesHash: hash, content, model: SUMMARY_MODEL, createdAt })
      .onConflictDoUpdate({
        target: schema.faithSummary.userId,
        set: { favoritesHash: hash, content, model: SUMMARY_MODEL, createdAt },
      });

    return Response.json({ summary: content, createdAt, cached: false });
  } catch (e) {
    return handleError(e);
  }
}
