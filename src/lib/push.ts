import "server-only";
import { sendNotification, setVapidDetails } from "web-push";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";

let configured = false;
function configure() {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", pub, priv);
  configured = true;
  return true;
}

export type PushPayload = { title: string; body: string; url?: string; icon?: string; image?: string };

/** Send to every stored subscription; prunes ones the push service reports gone. */
export async function broadcast(payload: PushPayload) {
  if (!configure()) throw new Error("VAPID keys not configured");
  const subs = await db.select().from(schema.pushSubscription);
  let sent = 0;
  let removed = 0;
  const body = JSON.stringify(payload);
  // Small batches to stay within function limits.
  for (let i = 0; i < subs.length; i += 50) {
    await Promise.all(
      subs.slice(i, i + 50).map(async (s) => {
        try {
          await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, {
            TTL: 60 * 60 * 12,
          });
          sent++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            await db.delete(schema.pushSubscription).where(eq(schema.pushSubscription.id, s.id));
            removed++;
          } else {
            console.error("[push]", status, (e as Error).message);
          }
        }
      }),
    );
  }
  return { total: subs.length, sent, removed };
}
