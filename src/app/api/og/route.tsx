import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { verseById } from "@/lib/verse-service";
import { BIBLE_ID_RE, VERSE_ID_RE } from "@/lib/types";
import { DEFAULT_BIBLE_ID } from "@/lib/bible";
import { handleError, jsonError } from "@/lib/http";
import { SITE } from "@/lib/site";

const Q = z.object({
  verseId: z.string().regex(VERSE_ID_RE),
  bibleId: z.string().regex(BIBLE_ID_RE).optional(),
  art: z.string().max(60).optional(),
  format: z.enum(["story", "og"]).optional(),
});

const FONT_DIR = path.join(process.cwd(), "src", "assets", "fonts");
const font = (f: string) => readFile(path.join(FONT_DIR, f));

async function artDataUrl(file: string | undefined, width: number) {
  if (!file) return null;
  try {
    const buf = await readFile(path.join(process.cwd(), "public", file));
    const jpg = await sharp(buf).resize({ width, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch {
    return null;
  }
}

async function prepare(q: z.infer<typeof Q>) {
  const { verseId, bibleId = DEFAULT_BIBLE_ID, art, format = "story" } = q;
  const story = format === "story";
  const verse = await verseById(verseId, bibleId, art);
  const [bg, serif, serifItalic, serifBold, sans] = await Promise.all([
    artDataUrl(verse.art?.srcSm.replace(/^\//, ""), story ? 1080 : 1200),
    font("cormorant-garamond-latin-500-normal.woff"),
    font("cormorant-garamond-latin-500-italic.woff"),
    font("cormorant-garamond-latin-600-normal.woff"),
    font("inter-latin-600-normal.woff"),
  ]);
  return { story, verse, bg, serif, serifItalic, serifBold, sans };
}

/** Shareable verse card. ?format=story → 1080×1920, og → 1200×630. */
export async function GET(req: NextRequest) {
  const parsed = Q.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return jsonError("Invalid parameters");

  let d: Awaited<ReturnType<typeof prepare>>;
  try {
    d = await prepare(parsed.data);
  } catch (e) {
    return handleError(e);
  }
  const { story, verse, bg, serif, serifItalic, serifBold, sans } = d;
  const W = story ? 1080 : 1200;
  const H = story ? 1920 : 630;
  const len = verse.text.length;
  const fontSize = story
    ? len > 420 ? 46 : len > 260 ? 56 : len > 140 ? 66 : 78
    : len > 300 ? 30 : len > 160 ? 38 : 48;

  return new ImageResponse(
      (
        <div style={{ width: W, height: H, display: "flex", position: "relative", background: "#0d0b14", fontFamily: "Cormorant" }}>
          {bg && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img src={bg} width={W} height={H} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover" }} />
          )}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              background: "linear-gradient(180deg, rgba(13,11,20,0.35) 0%, rgba(13,11,20,0.72) 45%, rgba(13,11,20,0.92) 100%)",
            }}
          />
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              padding: story ? "160px 96px" : "48px 96px",
              color: "#f3e9d2",
              textAlign: "center",
            }}
          >
            <div style={{ display: "flex", width: story ? 64 : 36, height: 2, background: "#d4a857", marginBottom: story ? 56 : 24 }} />
            <div style={{ display: "flex", fontSize, lineHeight: 1.35, fontStyle: "italic", fontFamily: "CormorantItalic" }}>
              “{verse.text}”
            </div>
            <div
              style={{
                display: "flex",
                marginTop: story ? 56 : 24,
                fontSize: story ? 40 : 28,
                color: "#d4a857",
                fontFamily: "CormorantBold",
                letterSpacing: 2,
              }}
            >
              {verse.reference}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: story ? 72 : 24,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 14,
              color: "rgba(243,233,210,0.7)",
              fontFamily: "Inter",
              fontSize: story ? 24 : 16,
              letterSpacing: 6,
            }}
          >
            <svg width={story ? 22 : 14} height={story ? 30 : 20} viewBox="0 0 22 30">
              <path d="M9 0h4v8h9v4h-9v18H9V12H0V8h9z" fill="#d4a857" />
            </svg>
            {SITE.name.toUpperCase()}
          </div>
        </div>
      ),
      {
        width: W,
        height: H,
        fonts: [
          { name: "Cormorant", data: serif, weight: 500, style: "normal" },
          { name: "CormorantItalic", data: serifItalic, weight: 500, style: "italic" },
          { name: "CormorantBold", data: serifBold, weight: 600, style: "normal" },
          { name: "Inter", data: sans, weight: 600, style: "normal" },
        ],
        headers: { "Cache-Control": "public, max-age=86400, s-maxage=2592000" },
      },
    );
}
