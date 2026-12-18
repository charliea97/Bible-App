import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { randomVerse } from "@/lib/verse-service";
import { recentVerseIds, recordView } from "@/lib/activity";
import { TOPIC_KEYS, type Topic } from "@/data/verses";
import { BIBLE_ID_RE, VERSE_ID_RE } from "@/lib/types";
import { handleError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const topicParam = sp.get("topic");
    const topic = TOPIC_KEYS.includes(topicParam as Topic) ? (topicParam as Topic) : null;
    const bibleParam = sp.get("bibleId");
    const prevArtId = sp.get("prevArt")?.slice(0, 60) ?? null;
    const clientExclude = (sp.get("exclude") ?? "")
      .split(",")
      .filter((id) => VERSE_ID_RE.test(id))
      .slice(0, 60);

    const session = await getSession();
    const user = session?.user as { id: string; timezone?: string | null; preferredBibleId?: string | null } | undefined;
    const exclude = user ? [...clientExclude, ...(await recentVerseIds(user.id))] : clientExclude;
    const bibleId = bibleParam && BIBLE_ID_RE.test(bibleParam) ? bibleParam : user?.preferredBibleId;

    const verse = await randomVerse({ topic, bibleId, exclude, prevArtId });
    if (user) {
      // fire-and-forget: history + streak
      recordView(user.id, user.timezone, verse).catch((e) => console.error("[activity]", e));
    }
    return Response.json(verse, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return handleError(e);
  }
}
