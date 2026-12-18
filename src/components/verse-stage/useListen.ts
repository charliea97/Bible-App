"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ambient } from "@/lib/client/ambient";

type State = "idle" | "loading" | "playing";

/** Plays OpenAI TTS for a verse; falls back to the browser's speech synthesis. */
export function useListen() {
  const [state, setState] = useState<State>("idle");
  const audio = useRef<HTMLAudioElement | null>(null);
  const cache = useRef(new Map<string, string>());

  const stop = useCallback(() => {
    audio.current?.pause();
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setState("idle");
  }, []);

  useEffect(() => stop, [stop]);

  // Soften the background music while scripture is read aloud.
  useEffect(() => {
    ambient.duck(state !== "idle");
  }, [state]);

  const speakFallback = useCallback((text: string) => {
    const synth = window.speechSynthesis;
    if (!synth) return setState("idle");
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.88;
    u.pitch = 0.95;
    u.onend = () => setState("idle");
    u.onerror = () => setState("idle");
    synth.speak(u);
    setState("playing");
  }, []);

  const play = useCallback(
    async (v: { verseId: string; bibleId: string; text: string; reference: string }) => {
      if (state !== "idle") return stop();
      const key = `${v.bibleId}:${v.verseId}`;
      setState("loading");
      try {
        let url = cache.current.get(key);
        if (!url) {
          const res = await fetch(`/api/tts?${new URLSearchParams({ verseId: v.verseId, bibleId: v.bibleId })}`);
          if (!res.ok) throw new Error(String(res.status));
          url = URL.createObjectURL(await res.blob());
          cache.current.set(key, url);
        }
        const el = (audio.current ??= new Audio());
        el.src = url;
        el.onended = () => setState("idle");
        el.onerror = () => setState("idle");
        await el.play();
        setState("playing");
      } catch {
        speakFallback(`${v.text}. ${v.reference}.`);
      }
    },
    [state, stop, speakFallback],
  );

  return { state, play, stop };
}
