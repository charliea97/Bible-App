import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { verseById } from "@/lib/verse-service";
import { BIBLE_ID_RE, VERSE_ID_RE } from "@/lib/types";
import { SITE } from "@/lib/site";
import { SharedVerse } from "@/components/SharedVerse";

type Props = PageProps<"/v/[verseId]">;

async function resolve({ params, searchParams }: Props) {
  const { verseId: raw } = await params;
  const sp = await searchParams;
  const verseId = decodeURIComponent(raw);
  const b = typeof sp.b === "string" && BIBLE_ID_RE.test(sp.b) ? sp.b : undefined;
  const art = typeof sp.art === "string" ? sp.art.slice(0, 60) : undefined;
  if (!VERSE_ID_RE.test(verseId)) notFound();
  return { verseId, bibleId: b, artId: art };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { verseId, bibleId, artId } = await resolve(props);
  try {
    const v = await verseById(verseId, bibleId, artId);
    const og = `/api/og?${new URLSearchParams({ verseId, bibleId: v.bibleId, format: "og", ...(v.art ? { art: v.art.id } : {}) })}`;
    return {
      title: v.reference,
      description: `“${v.text.slice(0, 180)}”`,
      openGraph: { title: `${v.reference} · ${SITE.name}`, description: v.text.slice(0, 200), images: [{ url: og, width: 1200, height: 630 }] },
      twitter: { card: "summary_large_image", images: [og] },
    };
  } catch {
    return { title: "Verse" };
  }
}

export default function SharedVersePage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-night" />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content(props: Props) {
  const { verseId, bibleId, artId } = await resolve(props);
  let verse;
  try {
    verse = await verseById(verseId, bibleId, artId);
  } catch {
    notFound();
  }
  return <SharedVerse verse={verse} />;
}
