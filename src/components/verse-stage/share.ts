"use client";

import type { VersePayload } from "@/lib/types";

export function verseShareUrl(v: Pick<VersePayload, "verseId" | "bibleId" | "art">) {
  const qs = new URLSearchParams({ b: v.bibleId });
  if (v.art) qs.set("art", v.art.id);
  return `${window.location.origin}/v/${encodeURIComponent(v.verseId)}?${qs}`;
}

export function cardUrl(v: Pick<VersePayload, "verseId" | "bibleId" | "art">, format: "story" | "og" = "story") {
  const qs = new URLSearchParams({ verseId: v.verseId, bibleId: v.bibleId, format });
  if (v.art) qs.set("art", v.art.id);
  return `/api/og?${qs}`;
}

/**
 * Share the verse as an image (native share sheet when files are supported),
 * else share/copy the link, else download the image.
 */
export async function shareVerse(v: VersePayload): Promise<"shared" | "copied" | "downloaded" | "cancelled"> {
  const link = verseShareUrl(v);
  const text = `“${v.text}” — ${v.reference}`;
  try {
    const res = await fetch(cardUrl(v));
    if (!res.ok) throw new Error("card");
    const blob = await res.blob();
    const file = new File([blob], `${v.reference.replace(/[^\w]+/g, "-")}.png`, { type: "image/png" });

    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text, url: link });
      return "shared";
    }
    if (navigator.share) {
      await navigator.share({ title: v.reference, text, url: link });
      return "shared";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    await navigator.clipboard?.writeText(link).catch(() => {});
    return "downloaded";
  } catch (e) {
    if ((e as Error).name === "AbortError") return "cancelled";
    await navigator.clipboard?.writeText(`${text}\n${link}`);
    return "copied";
  }
}
