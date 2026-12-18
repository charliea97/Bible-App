"use client";
import { readJSON, writeJSON, removeKey, KEYS } from "./storage";

export type GuestFavorite = {
  verseId: string;
  bibleId: string;
  artId: string | null;
  reference: string;
  savedAt: number;
};

export const guestKey = (f: { verseId: string; bibleId: string }) => `${f.bibleId}:${f.verseId}`;

export function getGuestFavorites(): GuestFavorite[] {
  const v = readJSON<GuestFavorite[]>(KEYS.guestFavs, []);
  return Array.isArray(v) ? v : [];
}

/** Add or remove; returns the new list. Deduped by bible+verse. */
export function toggleGuestFavorite(fav: GuestFavorite, on: boolean): GuestFavorite[] {
  const others = getGuestFavorites().filter((f) => guestKey(f) !== guestKey(fav));
  const next = on ? [...others, fav].slice(-200) : others;
  writeJSON(KEYS.guestFavs, next);
  return next;
}

export function clearGuestFavorites() {
  removeKey(KEYS.guestFavs);
}

/** Pure merge helper (used for tests and sync): unique by key, later wins. */
export function dedupeFavorites<T extends { verseId: string; bibleId: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  for (const i of items) map.set(guestKey(i), i);
  return [...map.values()];
}
