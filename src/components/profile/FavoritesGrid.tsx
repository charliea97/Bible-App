"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ProfileFavorite } from "@/lib/profile-data";
import { removeFavoriteById, setFavorite } from "@/app/actions/favorites";
import { ReflectSheet } from "../verse-stage/ReflectSheet";
import { useToast } from "../Toast";
import { Empty } from "./ProfileView";

export function FavoritesGrid({ favorites, onRemoved }: { favorites: ProfileFavorite[]; onRemoved: (id: number) => void }) {
  const toast = useToast();
  const [open, setOpen] = useState<ProfileFavorite | null>(null);

  if (!favorites.length) return <Empty text="Tap the heart on a verse that speaks to you." cta />;

  const remove = async (f: ProfileFavorite) => {
    onRemoved(f.id);
    try {
      await removeFavoriteById(f.id);
      toast(`Removed ${f.reference}`, {
        label: "Undo",
        onClick: async () => {
          await setFavorite({ verseId: f.verseId, bibleId: f.bibleId, artId: f.art?.id ?? null }, true);
          window.location.reload();
        },
      });
    } catch {
      toast("Couldn’t remove that verse.");
    }
  };

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AnimatePresence initial={false}>
          {favorites.map((f, i) => (
            <motion.li
              key={f.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i * 0.05, 0.6) } }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10"
            >
              <button onClick={() => setOpen(f)} className="focus-ring block w-full text-left">
                {f.art && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={f.art.thumb}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-700 group-hover:scale-105 group-hover:opacity-60"
                    style={{ objectPosition: f.art.focal }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/40" />
                <div className="relative flex min-h-[11rem] flex-col justify-end p-5">
                  <p className="line-clamp-4 font-serif text-lg italic leading-snug text-parchment">“{f.text}”</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-serif text-base tracking-wider text-gold-soft">{f.reference}</span>
                    {f.reflectionCount > 0 && (
                      <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[0.65rem] text-gold-soft">
                        {f.reflectionCount} reflection{f.reflectionCount === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                </div>
              </button>
              <button
                onClick={() => remove(f)}
                aria-label={`Remove ${f.reference}`}
                className="focus-ring absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-night/60 text-parchment/60 opacity-100 backdrop-blur transition hover:text-ember sm:opacity-0 sm:group-hover:opacity-100"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
                </svg>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {open && (
        <ReflectSheet open={Boolean(open)} onClose={() => setOpen(null)} verse={open} signedIn favoriteId={open.id} />
      )}
    </>
  );
}
