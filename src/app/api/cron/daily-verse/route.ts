import { NextRequest } from "next/server";
import { dailyVerse } from "@/lib/verse-service";
import { broadcast } from "@/lib/push";
import { handleError, jsonError } from "@/lib/http";
import { SITE } from "@/lib/site";

export const maxDuration = 60;

/** Vercel Cron → sends today's Verse of the Day to all push subscribers. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return jsonError("Unauthorized", 401);
  }
  try {
    const day = new Date().toISOString().slice(0, 10);
    const verse = await dailyVerse(day);
    const body = verse.text.length > 180 ? `${verse.text.slice(0, 177).trimEnd()}…` : verse.text;
    const result = await broadcast({
      title: `${SITE.name} · ${verse.reference}`,
      body,
      url: "/?daily=1",
      icon: "/icons/icon-192.png",
      image: verse.art?.srcSm,
    });
    return Response.json({ day, verse: verse.reference, ...result });
  } catch (e) {
    return handleError(e);
  }
}
