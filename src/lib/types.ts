import type { Art } from "./art";

/** Verse payload sent to the client. */
export type VersePayload = {
  verseId: string;
  bibleId: string;
  reference: string;
  text: string;
  copyright: string;
  fumsId: string | null;
  fumsScript: string | null;
  art: Art | null;
  isDaily?: boolean;
};

export const BIBLE_ID_RE = /^[A-Za-z0-9-]{4,40}$/;
export const VERSE_ID_RE = /^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}(-[1-3A-Z]{3}\.\d{1,3}\.\d{1,3})?$/;
export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
