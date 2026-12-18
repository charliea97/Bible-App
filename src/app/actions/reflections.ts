"use server";

import { z } from "zod";
import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const Body = z.string().trim().min(1).max(5000);

async function ownsFavorite(userId: string, favoriteId: number) {
  const [row] = await db
    .select({ id: schema.favorite.id })
    .from(schema.favorite)
    .where(and(eq(schema.favorite.id, favoriteId), eq(schema.favorite.userId, userId)));
  return Boolean(row);
}

export async function addReflection(favoriteId: number, body: string) {
  const user = await requireUser();
  const fid = z.number().int().parse(favoriteId);
  if (!(await ownsFavorite(user.id, fid))) throw new Error("Not found");
  const [row] = await db
    .insert(schema.reflection)
    .values({ favoriteId: fid, userId: user.id, body: Body.parse(body) })
    .returning();
  return { id: row.id, body: row.body, createdAt: row.createdAt.toISOString() };
}

export async function listReflections(favoriteId: number) {
  const user = await requireUser();
  const rows = await db
    .select()
    .from(schema.reflection)
    .where(and(eq(schema.reflection.favoriteId, z.number().int().parse(favoriteId)), eq(schema.reflection.userId, user.id)))
    .orderBy(asc(schema.reflection.createdAt));
  return rows.map((r) => ({ id: r.id, body: r.body, createdAt: r.createdAt.toISOString() }));
}

export async function deleteReflection(id: number) {
  const user = await requireUser();
  await db
    .delete(schema.reflection)
    .where(and(eq(schema.reflection.id, z.number().int().parse(id)), eq(schema.reflection.userId, user.id)));
}
