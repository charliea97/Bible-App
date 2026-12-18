import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isPassage } from "@/data/verses";

const BASE = process.env.API_BIBLE_BASE_URL || "https://rest.api.bible/v1";
export const DEFAULT_BIBLE_ID = process.env.API_BIBLE_DEFAULT_BIBLE_ID || "de4e12af7f28f599-02";

export type VerseText = {
  verseId: string;
  bibleId: string;
  reference: string;
  text: string;
  copyright: string;
  fumsId: string | null;
  /** Script URL API.Bible asks clients to load for Fair Use tracking. */
  fumsScript: string | null;
};

export type BibleVersion = {
  id: string;
  abbreviation: string;
  name: string;
  description: string | null;
};

export const BIBLE_ERROR_PREFIX = "[api.bible]";

export class BibleApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    // Prefix + status survive serialisation across the `use cache` boundary (class identity does not).
    super(`${BIBLE_ERROR_PREFIX} ${status} ${message}`);
    this.name = "BibleApiError";
  }
}

export function asBibleError(e: unknown): { status: number } | null {
  if (e instanceof BibleApiError) return { status: e.status };
  const msg = e instanceof Error ? e.message : "";
  const m = msg.match(/^\[api\.bible\] (\d{3}) /);
  return m ? { status: Number(m[1]) } : null;
}

async function apiGet<T>(path: string): Promise<T> {
  const key = process.env.API_BIBLE_KEY;
  if (!key) throw new BibleApiError("API_BIBLE_KEY is not configured", 500);
  const res = await fetch(`${BASE}${path}`, { headers: { "api-key": key } });
  if (!res.ok) {
    throw new BibleApiError(`API.Bible ${res.status} for ${path.split("?")[0]}`, res.status);
  }
  return res.json() as Promise<T>;
}

/** Normalise API text: collapse whitespace, strip pilcrows & stray brackets. */
export function cleanText(raw: string) {
  return raw
    .replace(/¶/g, "")
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function safeFumsUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw.replace(/^\/\//, "")}`);
    return u.protocol === "https:" && /(^|\.)api\.bible$/.test(u.hostname) ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Fetch verse or passage text. Scripture never changes → cache for as long as possible. */
export async function getVerseText(verseId: string, bibleId: string = DEFAULT_BIBLE_ID): Promise<VerseText> {
  "use cache";
  cacheLife("max");
  cacheTag(`verse:${bibleId}:${verseId}`);

  const kind = isPassage(verseId) ? "passages" : "verses";
  const qs = new URLSearchParams({
    "content-type": "text",
    "include-notes": "false",
    "include-titles": "false",
    "include-chapter-numbers": "false",
    "include-verse-numbers": "false",
    "include-verse-spans": "false",
  });
  const json = await apiGet<{
    data: { id: string; reference: string; content: string; copyright?: string };
    meta?: { fumsId?: string; fumsJsInclude?: string };
  }>(`/bibles/${encodeURIComponent(bibleId)}/${kind}/${encodeURIComponent(verseId)}?${qs}`);

  return {
    verseId,
    bibleId,
    reference: json.data.reference,
    text: cleanText(json.data.content),
    copyright: cleanText(json.data.copyright ?? ""),
    fumsId: json.meta?.fumsId ?? null,
    fumsScript: safeFumsUrl(json.meta?.fumsJsInclude),
  };
}

/** English Bibles available to this API key. */
export async function listBibles(): Promise<BibleVersion[]> {
  "use cache";
  cacheLife("days");

  const json = await apiGet<{
    data: { id: string; abbreviationLocal?: string; abbreviation: string; nameLocal?: string; name: string; descriptionLocal?: string | null; description?: string | null }[];
  }>(`/bibles?language=eng`);

  const seen = new Set<string>();
  return json.data
    .map((b) => ({
      id: b.id,
      abbreviation: b.abbreviationLocal || b.abbreviation,
      name: b.nameLocal || b.name,
      description: b.descriptionLocal ?? b.description ?? null,
    }))
    .filter((b) => (seen.has(b.id) ? false : (seen.add(b.id), true)))
    .sort((a, b) => a.name.localeCompare(b.name));
}
