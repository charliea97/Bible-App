"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { getSession } from "@/lib/auth";

const Sub = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});

export async function subscribePush(raw: unknown, timezone?: string) {
  const sub = Sub.parse(raw);
  const session = await getSession();
  const values = {
    endpoint: sub.endpoint,
    p256dh: sub.keys.p256dh,
    auth: sub.keys.auth,
    timezone: timezone?.slice(0, 64) ?? null,
    userId: session?.user.id ?? null,
  };
  await db
    .insert(schema.pushSubscription)
    .values(values)
    .onConflictDoUpdate({ target: schema.pushSubscription.endpoint, set: values });
  return { ok: true };
}

export async function unsubscribePush(endpoint: string) {
  await db.delete(schema.pushSubscription).where(eq(schema.pushSubscription.endpoint, z.string().max(1000).parse(endpoint)));
  return { ok: true };
}
