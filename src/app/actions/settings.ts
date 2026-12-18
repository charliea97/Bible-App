"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { isValidTimezone } from "@/lib/streak";
import { BIBLE_ID_RE } from "@/lib/types";

const Settings = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  preferredBibleId: z.string().regex(BIBLE_ID_RE).nullable().optional(),
  timezone: z.string().max(64).refine(isValidTimezone).optional(),
});

export async function updateSettings(raw: z.infer<typeof Settings>) {
  const user = await requireUser();
  const s = Settings.parse(raw);
  await db
    .update(schema.user)
    .set({ ...s, updatedAt: new Date() })
    .where(eq(schema.user.id, user.id));
  return { ok: true };
}
