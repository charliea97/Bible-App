"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Sheet } from "../Sheet";
import { useToast } from "../Toast";
import { addReflection, deleteReflection, listReflections } from "@/app/actions/reflections";
import { getFavoriteId } from "@/app/actions/favorites";
import { readJSON, writeJSON, removeKey, KEYS } from "@/lib/client/storage";

const PROMPTS = [
  "What is God saying to you through this today?",
  "Which word or phrase holds your attention? Why?",
  "Where in your life does this verse meet you right now?",
  "What would it look like to live this out tomorrow?",
  "Is there a prayer rising in you as you read this?",
  "What does this reveal about God’s heart toward you?",
];

type Entry = { id: number; body: string; createdAt: string };

export function ReflectSheet({
  open,
  onClose,
  verse,
  signedIn,
  favoriteId: knownId,
}: {
  open: boolean;
  onClose: () => void;
  verse: { verseId: string; bibleId: string; reference: string; text: string };
  signedIn: boolean;
  favoriteId?: number | null;
}) {
  const toast = useToast();
  const draftKey = KEYS.reflectDraft(`${verse.bibleId}:${verse.verseId}`);
  const prompt = useMemo(
    () => PROMPTS[[...verse.verseId].reduce((a, c) => a + c.charCodeAt(0), 0) % PROMPTS.length],
    [verse.verseId],
  );
  const [body, setBody] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [favoriteId, setFavoriteId] = useState<number | null>(knownId ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore local draft on open
    setBody(readJSON<string>(draftKey, ""));
    if (!signedIn) return;
    let cancelled = false;
    (async () => {
      const id = knownId ?? (await getFavoriteId(verse.verseId, verse.bibleId));
      if (cancelled) return;
      setFavoriteId(id);
      if (id) setEntries(await listReflections(id));
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, signedIn, knownId, verse.verseId, verse.bibleId, draftKey]);

  const save = async () => {
    if (!favoriteId || !body.trim()) return;
    setSaving(true);
    try {
      const entry = await addReflection(favoriteId, body);
      setEntries((e) => [...e, entry]);
      setBody("");
      removeKey(draftKey);
      toast("Reflection saved");
    } catch {
      toast("Couldn’t save just now. Your words are kept here.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    setEntries((e) => e.filter((x) => x.id !== id));
    await deleteReflection(id).catch(() => toast("Couldn’t delete that entry."));
  };

  return (
    <Sheet open={open} onClose={onClose} title="Reflect">
      <p className="mb-1 text-center font-serif text-sm italic text-parchment-dim line-clamp-3">“{verse.text}”</p>
      <p className="mb-5 text-center text-xs tracking-[0.15em] text-gold-soft">{verse.reference}</p>

      {entries.length > 0 && (
        <ol className="mb-5 space-y-3">
          {entries.map((e) => (
            <motion.li
              key={e.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div className="mb-1 flex items-center justify-between text-[0.7rem] uppercase tracking-wider text-parchment-dim/70">
                <time>{new Date(e.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</time>
                <button onClick={() => remove(e.id)} className="focus-ring opacity-60 transition hover:text-ember hover:opacity-100">
                  Delete
                </button>
              </div>
              <p className="whitespace-pre-wrap font-serif text-lg leading-snug text-parchment">{e.body}</p>
            </motion.li>
          ))}
        </ol>
      )}

      <label htmlFor="reflection" className="mb-2 block font-serif text-lg text-gold-soft">
        {prompt}
      </label>
      <textarea
        id="reflection"
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          writeJSON(draftKey, e.target.value);
        }}
        rows={5}
        maxLength={5000}
        placeholder="Write freely. This is between you and God."
        className="focus-ring w-full resize-none rounded-2xl border border-white/10 bg-night/50 p-4 font-serif text-lg leading-relaxed text-parchment placeholder:text-parchment-dim/40 focus:border-gold/40 focus:outline-none"
      />
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-parchment-dim/60">{signedIn ? "Private to you" : "Draft kept on this device"}</span>
        {signedIn ? (
          <button
            onClick={save}
            disabled={!body.trim() || saving || !favoriteId}
            className="focus-ring rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-night transition hover:bg-gold-soft disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save reflection"}
          </button>
        ) : (
          <Link
            href="/login?next=/"
            className="focus-ring rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-night transition hover:bg-gold-soft"
          >
            Sign in to keep it
          </Link>
        )}
      </div>
    </Sheet>
  );
}
