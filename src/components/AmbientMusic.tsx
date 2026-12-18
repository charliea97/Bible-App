"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ambient } from "@/lib/client/ambient";

export function useAmbient() {
  return useSyncExternalStore(ambient.subscribe, ambient.getState, ambient.getServerState);
}

/**
 * Mounted once in the root layout so the music continues across every page.
 * Starts on the first user gesture (browser autoplay rules) if enabled.
 */
export function AmbientMusic() {
  const { enabled } = useAmbient();

  useEffect(() => {
    if (!enabled) return;
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const onGesture = () => {
      ambient.start();
      events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
    };
    events.forEach((ev) => window.addEventListener(ev, onGesture, true));
    return () => events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
  }, [enabled]);

  useEffect(() => {
    const onVis = () => ambient.setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return null;
}
