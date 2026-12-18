"use client";

/** localStorage helpers that never throw (private mode, blocked storage, SSR). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

export const KEYS = {
  guestFavs: "vl:guest-favorites",
  bible: "vl:bible",
  recent: "vl:recent",
  lastDaily: "vl:last-daily",
  topic: "vl:topic",
  reflectDraft: (verseId: string) => `vl:draft:${verseId}`,
  offline: "vl:offline-verses",
};
