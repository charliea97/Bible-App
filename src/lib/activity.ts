import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "./db";
import { localDay, computeStreak } from "./streak";

export async function recordView(
  userId: string,
  tz: string | null | undefined,
  v: { verseId: string; bibleId: string; reference: string },
) {
  await Promise.all([
    db.insert(schema.verseView).values({ userId, ...v }),
    db.insert(schema.userActivity).values({ userId, day: localDay(tz) }).onConflictDoNothing(),
  ]);
}

export async function recentVerseIds(userId: string, limit = 40) {
  const rows = await db
    .select({ verseId: schema.verseView.verseId })
    .from(schema.verseView)
    .where(eq(schema.verseView.userId, userId))
    .orderBy(desc(schema.verseView.viewedAt))
    .limit(limit);
  return rows.map((r) => r.verseId);
}

export async function getStreak(userId: string, tz: string | null | undefined) {
  const rows = await db
    .select({ day: schema.userActivity.day })
    .from(schema.userActivity)
    .where(eq(schema.userActivity.userId, userId))
    .orderBy(desc(schema.userActivity.day))
    .limit(400);
  return computeStreak(
    rows.map((r) => r.day),
    localDay(tz),
  );
}

export async function getHistory(userId: string, limit = 50) {
  return db
    .select()
    .from(schema.verseView)
    .where(and(eq(schema.verseView.userId, userId)))
    .orderBy(desc(schema.verseView.viewedAt))
    .limit(limit);
}
