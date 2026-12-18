import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { dailyVerse } from "@/lib/verse-service";
import { recordView } from "@/lib/activity";
import { BIBLE_ID_RE, DAY_RE } from "@/lib/types";
import { handleError, jsonError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const day = sp.get("day") ?? new Date().toISOString().slice(0, 10);
    if (!DAY_RE.test(day)) return jsonError("Invalid day");
    // Only allow days within ±2 of server time (timezones), not arbitrary dates.
    const diff = Math.abs(Date.parse(`${day}T12:00:00Z`) - Date.now());
    if (!(diff < 2.5 * 86_400_000)) return jsonError("Invalid day");

    const session = await getSession();
    const user = session?.user as { id: string; timezone?: string | null; preferredBibleId?: string | null } | undefined;
    const bibleParam = sp.get("bibleId");
    const bibleId = bibleParam && BIBLE_ID_RE.test(bibleParam) ? bibleParam : user?.preferredBibleId;

    const verse = await dailyVerse(day, bibleId);
    if (user) recordView(user.id, user.timezone, verse).catch((e) => console.error("[activity]", e));
    return Response.json(verse, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return handleError(e);
  }
}
