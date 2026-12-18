"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useSession } from "@/lib/auth-client";
import type { VersePayload } from "@/lib/types";
import { TOPICS, TOPIC_KEYS, type Topic } from "@/data/verses";
import { readJSON, writeJSON, KEYS } from "@/lib/client/storage";
import { getGuestFavorites, guestKey, toggleGuestFavorite } from "@/lib/client/guest-favorites";
import { todayLocal } from "@/lib/client/local-day";
import { listFavoriteKeys, setFavorite } from "@/app/actions/favorites";
import { useToast } from "../Toast";
import { ArtBackdrop } from "./ArtBackdrop";
import { VerseText } from "./VerseText";
import { CrossButton } from "./CrossButton";
import { HeartButton } from "./HeartButton";
import { ActionRow } from "./ActionRow";
import { TopicSheet } from "./TopicSheet";
import { ReflectSheet } from "./ReflectSheet";
import { ArtCredit } from "./ArtCredit";
import { Fums } from "./Fums";
import { useListen } from "./useListen";
import { shareVerse } from "./share";

const MIN_TRANSITION_MS = 650; // let the old verse finish dissolving

function preloadImage(src: string | undefined, timeout = 2500) {
  if (!src) return Promise.resolve();
  const isSmall = window.matchMedia("(max-width: 840px)").matches;
  const url = isSmall ? src.replace(/\.webp$/, "-sm.webp") : src;
  return Promise.race([
    new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = img.onerror = () => resolve();
      img.src = url;
      img.decode?.().then(resolve, resolve);
    }),
    new Promise<void>((r) => setTimeout(r, timeout)),
  ]);
}

export function VerseStage() {
  const toast = useToast();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const signedIn = Boolean(session);

  const [verse, setVerse] = useState<VersePayload | null>(null);
  const [visible, setVisible] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [favKeys, setFavKeys] = useState<Set<string>>(new Set());
  const [topicOpen, setTopicOpen] = useState(false);
  const [reflectOpen, setReflectOpen] = useState(false);
  const listen = useListen();
  const busyRef = useRef(false);
  const prevArtRef = useRef<string | null>(null);
  const stopListening = listen.stop;
  const started = useRef(false);

  const key = verse ? `${verse.bibleId}:${verse.verseId}` : "";
  const isFav = key ? favKeys.has(key) : false;

  /* ── Favorites source of truth: server when signed in, device otherwise ── */
  const loadFavorites = useCallback(async () => {
    if (signedIn) {
      try {
        setFavKeys(new Set(await listFavoriteKeys()));
      } catch {}
    } else {
      setFavKeys(new Set(getGuestFavorites().map(guestKey)));
    }
  }, [signedIn]);

  useEffect(() => {
    if (isPending) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external store
    loadFavorites();
    const onChange = () => loadFavorites();
    window.addEventListener("vl:favorites-changed", onChange);
    return () => window.removeEventListener("vl:favorites-changed", onChange);
  }, [isPending, loadFavorites]);

  /* ── Fetch a verse (daily or random), preload its art, then reveal ── */
  const fetchVerse = useCallback(
    async (mode: "daily" | "random", opts: { topic?: Topic | null } = {}) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      stopListening();
      const started = Date.now();
      setVisible(false);

      try {
        const bibleId = readJSON<string | null>(KEYS.bible, null);
        const recent = readJSON<string[]>(KEYS.recent, []);
        const qs = new URLSearchParams();
        if (bibleId) qs.set("bibleId", bibleId);
        if (mode === "daily") qs.set("day", todayLocal());
        else {
          const t = opts.topic !== undefined ? opts.topic : topic;
          if (t) qs.set("topic", t);
          if (recent.length) qs.set("exclude", recent.slice(-30).join(","));
          if (prevArtRef.current) qs.set("prevArt", prevArtRef.current);
        }

        const res = await fetch(`/api/verse/${mode}?${qs}`, { cache: "no-store" });
        const data = (await res.json()) as VersePayload & { error?: string };
        if (!res.ok) throw new Error(data.error || "Unable to receive a verse right now.");

        await Promise.all([
          preloadImage(data.art?.src),
          new Promise((r) => setTimeout(r, Math.max(0, MIN_TRANSITION_MS - (Date.now() - started)))),
        ]);

        writeJSON(KEYS.recent, [...recent.filter((id) => id !== data.verseId), data.verseId].slice(-40));
        const offline = readJSON<VersePayload[]>(KEYS.offline, []);
        writeJSON(KEYS.offline, [{ ...data, art: null }, ...offline.filter((v) => v.verseId !== data.verseId)].slice(0, 20));
        if (mode === "daily") writeJSON(KEYS.lastDaily, todayLocal());

        prevArtRef.current = data.art?.id ?? null;
        setVerse(data);
        setVisible(true);
      } catch (e) {
        setError((e as Error).message || "Unable to receive a verse right now.");
        setVisible(true);
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [topic, stopListening],
  );

  /* ── First load: Verse of the Day once per local day, otherwise random ── */
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const saved = readJSON<string | null>(KEYS.topic, null);
    const initialTopic = saved && TOPIC_KEYS.includes(saved as Topic) ? (saved as Topic) : null;
    setTopic(initialTopic);
    const forceDaily = new URLSearchParams(window.location.search).has("daily");
    const seenToday = readJSON<string | null>(KEYS.lastDaily, null) === todayLocal();
    fetchVerse(forceDaily || !seenToday ? "daily" : "random", { topic: initialTopic });
  }, [fetchVerse]);

  const next = useCallback(() => fetchVerse("random"), [fetchVerse]);

  /* ── Heart ── */
  const toggleFavorite = useCallback(async () => {
    if (!verse) return;
    const k = `${verse.bibleId}:${verse.verseId}`;
    const on = !favKeys.has(k);
    setFavKeys((prev) => {
      const n = new Set(prev);
      if (on) n.add(k);
      else n.delete(k);
      return n;
    });

    if (signedIn) {
      try {
        await setFavorite({ verseId: verse.verseId, bibleId: verse.bibleId, artId: verse.art?.id ?? null }, on);
        if (on) toast("Saved to your profile", { label: "Reflect", onClick: () => setReflectOpen(true) });
      } catch {
        setFavKeys((prev) => {
          const n = new Set(prev);
          if (on) n.delete(k);
          else n.add(k);
          return n;
        });
        toast("Couldn’t save just now. Please try again.");
      }
    } else {
      const list = toggleGuestFavorite(
        { verseId: verse.verseId, bibleId: verse.bibleId, artId: verse.art?.id ?? null, reference: verse.reference, savedAt: Date.now() },
        on,
      );
      if (on && list.length === 1) {
        toast("Saved on this device", { label: "Sign up to keep it", onClick: () => router.push("/login?mode=signup") });
      } else if (on) {
        toast("Saved");
      }
    }
  }, [verse, favKeys, signedIn, toast, router]);

  const onShare = useCallback(async () => {
    if (!verse) return;
    toast("Preparing your card…");
    const r = await shareVerse(verse);
    if (r === "copied") toast("Verse copied to clipboard");
    if (r === "downloaded") toast("Image saved · link copied");
  }, [verse, toast]);

  /* ── Keyboard: → / N new verse, S / L save ── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input,textarea,[role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "n") next();
      if (e.key.toLowerCase() === "s" || e.key.toLowerCase() === "l") toggleFavorite();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, toggleFavorite]);

  const changeTopic = (t: Topic | null) => {
    setTopic(t);
    writeJSON(KEYS.topic, t);
    fetchVerse("random", { topic: t });
  };

  return (
    <main className="relative flex min-h-dvh flex-col">
      <ArtBackdrop art={verse?.art ?? null} dim={reflectOpen || topicOpen} />
      {verse && <Fums fumsId={verse.fumsId} script={verse.fumsScript} />}

      {/* Verse */}
      <section className="flex flex-1 items-center justify-center px-6 pb-4 pt-24 sm:px-10" aria-live="polite">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-sm text-center"
            >
              <p className="font-serif text-2xl italic text-parchment">“Be still, and know that I am God.”</p>
              <p className="mt-2 text-sm tracking-widest text-gold-soft">Psalm 46:10</p>
              <p className="mt-6 text-sm text-parchment-dim">{error}</p>
            </motion.div>
          ) : verse && visible ? (
            <VerseText
              key={key}
              text={verse.text}
              reference={verse.reference}
              copyright={verse.copyright}
              label={verse.isDaily ? "Verse of the Day" : topic ? TOPICS[topic].label : undefined}
            />
          ) : (
            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }} className="h-px w-16 bg-gold/50" />
          )}
        </AnimatePresence>
      </section>

      {/* Controls */}
      <motion.section
        className="pb-safe relative z-10 flex flex-col items-center gap-3 px-6"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.9, ease: [0.2, 0.65, 0.3, 0.9] }}
      >
        {verse && !error && (
          <ActionRow
            listenState={listen.state}
            onListen={() => listen.play(verse)}
            onShare={onShare}
            onReflect={() => setReflectOpen(true)}
            showReflect={isFav}
          />
        )}
        <div className="flex items-center gap-7">
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => setTopicOpen(true)}
            aria-label={`Choose a topic (currently ${topic ? TOPICS[topic].label : "anything"})`}
            className="glass focus-ring flex h-14 w-14 items-center justify-center rounded-full text-parchment/80 hover:text-gold-soft"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5 19 19M19 5l-2.5 2.5M7.5 16.5 5 19" strokeLinecap="round" />
              <circle cx="12" cy="12" r="2.5" fill={topic ? "currentColor" : "none"} />
            </svg>
          </motion.button>
          <CrossButton onPress={error && !verse ? () => fetchVerse("daily") : next} busy={busy} />
          <HeartButton active={isFav} onToggle={toggleFavorite} disabled={!verse || busy} />
        </div>
        <button
          onClick={() => setTopicOpen(true)}
          className="focus-ring rounded-full px-3 py-1 text-[0.68rem] uppercase tracking-[0.3em] text-parchment-dim/60 transition hover:text-gold-soft"
        >
          ✦ {topic ? TOPICS[topic].label : "Random"}
        </button>
      </motion.section>

      {verse?.art && <ArtCredit art={verse.art} />}

      <TopicSheet open={topicOpen} onClose={() => setTopicOpen(false)} value={topic} onChange={changeTopic} />
      {verse && (
        <ReflectSheet open={reflectOpen} onClose={() => setReflectOpen(false)} verse={verse} signedIn={signedIn} />
      )}
    </main>
  );
}
