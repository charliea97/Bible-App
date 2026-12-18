"use client";

import { useSyncExternalStore } from "react";
import { KEYS } from "@/lib/client/storage";

type Saved = { verseId: string; reference: string; text: string };

let cache: { raw: string | null; value: Saved[] } = { raw: null, value: [] };
function read(): Saved[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEYS.offline);
  } catch {}
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? JSON.parse(raw) : [] };
    } catch {
      cache = { raw, value: [] };
    }
  }
  return cache.value;
}
const EMPTY: Saved[] = [];

export function OfflineVerses() {
  const verses = useSyncExternalStore(() => () => {}, read, () => EMPTY);
  if (!verses.length) {
    return <p className="mt-10 font-serif text-xl italic text-parchment-dim">“Be still, and know that I am God.” (Psalm 46:10)</p>;
  }
  return (
    <ul className="mt-10 w-full max-w-xl space-y-4">
      {verses.map((v) => (
        <li key={v.verseId} className="glass rounded-3xl p-5">
          <p className="font-serif text-lg italic leading-snug text-parchment">“{v.text}”</p>
          <p className="mt-2 font-serif tracking-wider text-gold-soft">{v.reference}</p>
        </li>
      ))}
    </ul>
  );
}
