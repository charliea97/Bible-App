"use client";

import { syncGuestFavorites } from "@/app/actions/favorites";
import { clearGuestFavorites, getGuestFavorites } from "./guest-favorites";

let inFlight: Promise<number> | null = null;

/**
 * Merge locally-saved guest hearts into the signed-in account.
 * Safe to call from several places at once: concurrent calls share one request.
 * Resolves to the number of newly added favorites.
 */
export function syncGuestFavoritesOnce(): Promise<number> {
  if (inFlight) return inFlight;
  const guest = getGuestFavorites();
  if (!guest.length) return Promise.resolve(0);
  inFlight = syncGuestFavorites(guest.map(({ verseId, bibleId, artId }) => ({ verseId, bibleId, artId })))
    .then(({ added }) => {
      clearGuestFavorites();
      window.dispatchEvent(new Event("vl:favorites-changed"));
      return added;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}
