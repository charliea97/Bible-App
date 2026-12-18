"use server";

import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getVerseText } from "@/lib/bible";
import { getArt } from "@/lib/art";
import { BIBLE_ID_RE, VERSE_ID_RE } from "@/lib/types";

const FavInput = z.object({
  verseId: z.string().regex(VERSE_ID_RE),
  bibleId: z.string().regex(BIBLE_ID_RE),
  artId: z.string().max(60).nullish(),
});
export type FavInput = z.infer<typeof FavInput>;

/** Keys ("bibleId:verseId") of everything the user has favorited. */
export async function listFavoriteKeys(): Promise<string[]> {
  const user = await requireUser();
  const rows = await db
    .select({ verseId: schema.favorite.verseId, bibleId: schema.favorite.bibleId })
    .from(schema.favorite)
    .where(eq(schema.favorite.userId, user.id));
  return rows.map((r) => `${r.bibleId}:${r.verseId}`);
}

async function insertFavorite(userId: string, input: FavInput) {
  // Canonical text from API.Bible (cached) — never trust client-supplied scripture.
  const v = await getVerseText(input.verseId, input.bibleId);
  const artId = getArt(input.artId)?.id ?? null;
  const [row] = await db
    .insert(schema.favorite)
    .values({ userId, verseId: v.verseId, bibleId: v.bibleId, reference: v.reference, text: v.text, artId })
    .onConflictDoNothing()
    .returning({ id: schema.favorite.id });
  return row?.id ?? null;
}

export async function setFavorite(raw: FavInput, favorited: boolean) {
  const user = await requireUser();
  const input = FavInput.parse(raw);
  if (favorited) {
    await insertFavorite(user.id, input);
  } else {
    await db
      .delete(schema.favorite)
      .where(
        and(
          eq(schema.favorite.userId, user.id),
          eq(schema.favorite.verseId, input.verseId),
          eq(schema.favorite.bibleId, input.bibleId),
        ),
      );
  }
  return { favorited };
}

export async function removeFavoriteById(id: number) {
  const user = await requireUser();
  await db
    .delete(schema.favorite)
    .where(and(eq(schema.favorite.id, z.number().int().parse(id)), eq(schema.favorite.userId, user.id)));
}

/** Merge favorites saved while signed out. Dedupes via the unique index. */
export async function syncGuestFavorites(items: FavInput[]) {
  const user = await requireUser();
  const parsed = z.array(FavInput).max(200).parse(items);
  let added = 0;
  for (const item of parsed) {
    try {
      if (await insertFavorite(user.id, item)) added++;
    } catch (e) {
      console.error("[guest-sync]", item.verseId, (e as Error).message);
    }
  }
  return { added };
}

/** Look up the favorite row id for a verse (for attaching reflections). */
export async function getFavoriteId(verseId: string, bibleId: string) {
  const user = await requireUser();
  const [row] = await db
    .select({ id: schema.favorite.id })
    .from(schema.favorite)
    .where(
      and(
        eq(schema.favorite.userId, user.id),
        eq(schema.favorite.verseId, z.string().regex(VERSE_ID_RE).parse(verseId)),
        eq(schema.favorite.bibleId, z.string().regex(BIBLE_ID_RE).parse(bibleId)),
      ),
    );
  return row?.id ?? null;
}

export async function deleteFavorites(ids: number[]) {
  const user = await requireUser();
  if (!ids.length) return;
  await db
    .delete(schema.favorite)
    .where(and(eq(schema.favorite.userId, user.id), inArray(schema.favorite.id, z.array(z.number().int()).parse(ids))));
}
