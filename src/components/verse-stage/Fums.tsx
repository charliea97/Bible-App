"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _BAPI?: { t: (fumsId: string) => void };
  }
}

const loaded = new Map<string, Promise<void>>();
function loadScript(src: string) {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise<void>((resolve, reject) => {
        const el = document.createElement("script");
        el.src = src;
        el.async = true;
        el.onload = () => resolve();
        el.onerror = () => reject();
        document.head.appendChild(el);
      }),
    );
  }
  return loaded.get(src)!;
}

/** API.Bible Fair Use Management System: report each displayed verse. */
export function Fums({ fumsId, script }: { fumsId: string | null; script: string | null }) {
  useEffect(() => {
    if (!fumsId || !script) return;
    loadScript(script)
      .then(() => window._BAPI?.t(fumsId))
      .catch(() => {});
  }, [fumsId, script]);
  return null;
}
