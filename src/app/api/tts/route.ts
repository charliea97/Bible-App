import { NextRequest } from "next/server";
import { z } from "zod";
import { openai, TTS_MODEL, TTS_VOICE } from "@/lib/openai";
import { getVerseText } from "@/lib/bible";
import { BIBLE_ID_RE, VERSE_ID_RE } from "@/lib/types";
import { VERSE_IDS } from "@/data/verses";
import { handleError, jsonError } from "@/lib/http";

const Q = z.object({ verseId: z.string().regex(VERSE_ID_RE), bibleId: z.string().regex(BIBLE_ID_RE) });

/**
 * Reads a verse aloud. Text is looked up server-side from API.Bible, so this
 * endpoint can only ever speak scripture (not arbitrary text).
 */
export async function GET(req: NextRequest) {
  try {
    const parsed = Q.safeParse(Object.fromEntries(req.nextUrl.searchParams));
    // Curated verses only: bounds cost to a finite, CDN-cacheable set.
    if (!parsed.success || !VERSE_IDS.has(parsed.data.verseId)) return jsonError("Invalid verse");
    const v = await getVerseText(parsed.data.verseId, parsed.data.bibleId);

    const speech = await openai().audio.speech.create({
      model: TTS_MODEL,
      voice: TTS_VOICE,
      input: `${v.text} … ${v.reference.replace(/:/g, ", verse ").replace(/-/g, " through ")}.`,
      instructions:
        "Read slowly and reverently, like scripture read aloud in a quiet chapel. Warm, calm, unhurried, with gentle pauses.",
      response_format: "mp3",
    });

    return new Response(speech.body, {
      headers: {
        "Content-Type": "audio/mpeg",
        // Same verse → same audio; let browsers & CDN keep it.
        "Cache-Control": "public, max-age=2592000, s-maxage=2592000, immutable",
      },
    });
  } catch (e) {
    return handleError(e);
  }
}
