"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { ProfileData, ProfileFavorite } from "@/lib/profile-data";
import { FaithSummary } from "./FaithSummary";
import { FavoritesGrid } from "./FavoritesGrid";
import { Settings } from "./Settings";

type Tab = "saved" | "history" | "settings";

export function ProfileView({
  user,
  data,
  vapidKey,
}: {
  user: { name: string; email: string; image: string | null; createdAt: string };
  data: ProfileData;
  vapidKey: string | null;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("saved");
  const [favorites, setFavorites] = useState<ProfileFavorite[]>(data.favorites);

  // Guest favorites merged after sign-in → refresh server data.
  useEffect(() => {
    const onChange = () => router.refresh();
    window.addEventListener("vl:favorites-changed", onChange);
    return () => window.removeEventListener("vl:favorites-changed", onChange);
  }, [router]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- adopt fresh server data
  useEffect(() => setFavorites(data.favorites), [data.favorites]);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const since = new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24 sm:pt-28">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-10 flex flex-col items-center text-center"
      >
        <div className="relative">
          <div className="absolute -inset-2 rounded-full bg-[conic-gradient(from_0deg,#d4a857,transparent_40%,#d4a857_60%,transparent)] opacity-60 blur-md" />
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="relative h-20 w-20 rounded-full border border-gold/40 object-cover" />
          ) : (
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-night-3 font-serif text-3xl text-gold-soft">
              {initials}
            </div>
          )}
        </div>
        <h1 className="mt-5 font-serif text-4xl text-parchment">{user.name}</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.25em] text-parchment-dim/60">Walking since {since}</p>

        <dl className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
          <Stat label="day streak" value={data.streak} icon="flame" />
          <Stat label="saved" value={favorites.length} icon="heart" />
          <Stat label="reflections" value={data.reflectionTotal} icon="quill" />
        </dl>
      </motion.header>

      <FaithSummary favoriteCount={favorites.length} />

      {/* Tabs */}
      <div role="tablist" className="mx-auto mb-6 mt-12 flex w-fit gap-1 rounded-full border border-white/10 bg-night/50 p-1">
        {(
          [
            ["saved", "Saved"],
            ["history", "History"],
            ["settings", "Settings"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`focus-ring relative rounded-full px-5 py-2 text-sm transition ${tab === k ? "text-night" : "text-parchment-dim hover:text-parchment"}`}
          >
            {tab === k && <motion.span layoutId="profile-tab" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative font-medium">{label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          {tab === "saved" && <FavoritesGrid favorites={favorites} onRemoved={(id) => setFavorites((f) => f.filter((x) => x.id !== id))} />}
          {tab === "history" && <History items={data.history} />}
          {tab === "settings" && (
            <Settings user={user} preferredBibleId={data.preferredBibleId} timezone={data.timezone} vapidKey={vapidKey} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon: "flame" | "heart" | "quill" }) {
  const paths = {
    flame: "M12 22c4 0 7-2.8 7-7 0-3.5-2.2-6-4-8 .3 2-.6 3.6-2 4.2C13.5 8 12 5 9 2c.4 3.6-4 6.2-4 12 0 4.2 3 8 7 8z",
    heart: "M12 20.5s-7.5-4.6-9.6-9.3C.9 7.8 3 4 6.7 4c2.1 0 3.6 1.2 5.3 3.2C13.7 5.2 15.2 4 17.3 4 21 4 23.1 7.8 21.6 11.2 19.5 15.9 12 20.5 12 20.5z",
    quill: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z",
  };
  return (
    <div className="glass flex min-w-[5.5rem] flex-col items-center rounded-2xl px-3 py-3 sm:min-w-[7rem]">
      <svg viewBox="0 0 24 24" className="mb-1 h-4 w-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d={paths[icon]} strokeLinejoin="round" />
      </svg>
      <dd className="font-serif text-2xl text-parchment">{value}</dd>
      <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-parchment-dim/70">{label}</dt>
    </div>
  );
}

function History({ items }: { items: ProfileData["history"] }) {
  if (!items.length) {
    return <Empty text="Verses you receive will gather here." />;
  }
  return (
    <ol className="relative ml-3 border-l border-gold/20">
      {items.map((h, i) => (
        <motion.li
          key={h.verseId + h.viewedAt}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i * 0.03, 0.5) }}
          className="relative py-2.5 pl-6"
        >
          <span className="absolute -left-[4.5px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-gold/60" />
          <Link href={`/v/${h.verseId}?b=${h.bibleId}`} className="focus-ring group flex items-baseline justify-between gap-4">
            <span className="font-serif text-lg text-parchment transition group-hover:text-gold-soft">{h.reference}</span>
            <time className="shrink-0 text-xs text-parchment-dim/60">
              {new Date(h.viewedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </time>
          </Link>
        </motion.li>
      ))}
    </ol>
  );
}

export function Empty({ text, cta }: { text: string; cta?: boolean }) {
  return (
    <div className="flex flex-col items-center py-14 text-center">
      <svg viewBox="0 0 24 32" className="mb-4 h-8 w-6 opacity-40" aria-hidden>
        <path d="M10 0h4v9h10v4H14v19h-4V13H0V9h10z" fill="#d4a857" />
      </svg>
      <p className="max-w-xs font-serif text-xl italic text-parchment-dim">{text}</p>
      {cta && (
        <Link href="/" className="focus-ring mt-5 rounded-full border border-gold/40 px-5 py-2 text-sm text-gold-soft transition hover:bg-gold/10">
          Receive a verse
        </Link>
      )}
    </div>
  );
}
