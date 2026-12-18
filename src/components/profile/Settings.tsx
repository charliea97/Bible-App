"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { updateSettings } from "@/app/actions/settings";
import { subscribePush, unsubscribePush } from "@/app/actions/push";
import { writeJSON, KEYS } from "@/lib/client/storage";
import { useToast } from "../Toast";

type Bible = { id: string; abbreviation: string; name: string };

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = window.atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function Settings({
  user,
  preferredBibleId,
  timezone,
  vapidKey,
}: {
  user: { name: string; email: string };
  preferredBibleId: string | null;
  timezone: string;
  vapidKey: string | null;
}) {
  const toast = useToast();
  const router = useRouter();
  const [bibles, setBibles] = useState<Bible[] | null>(null);
  const [defaultId, setDefaultId] = useState<string>("");
  const [bibleId, setBibleId] = useState(preferredBibleId ?? "");
  const [name, setName] = useState(user.name);
  const [push, setPush] = useState<"unsupported" | "off" | "on" | "busy">("off");

  useEffect(() => {
    fetch("/api/bibles")
      .then((r) => r.json())
      .then((d) => {
        setBibles(d.bibles ?? []);
        setDefaultId(d.defaultId);
      })
      .catch(() => setBibles([]));

    const supported = Boolean(vapidKey) && "serviceWorker" in navigator && "PushManager" in window;
    (supported
      ? navigator.serviceWorker.getRegistration().then((reg) => reg?.pushManager.getSubscription() ?? null)
      : Promise.resolve(null)
    ).then((sub) => setPush(!supported ? "unsupported" : sub ? "on" : "off"));
  }, [vapidKey]);

  const saveBible = async (id: string) => {
    setBibleId(id);
    writeJSON(KEYS.bible, id || null);
    await updateSettings({ preferredBibleId: id || null });
    toast("Translation updated");
  };

  const saveName = async () => {
    if (!name.trim() || name.trim() === user.name) return;
    await updateSettings({ name: name.trim() });
    toast("Name updated");
    router.refresh();
  };

  const togglePush = async () => {
    if (!vapidKey) return;
    setPush("busy");
    try {
      const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
      await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await unsubscribePush(existing.endpoint);
        await existing.unsubscribe();
        setPush("off");
        toast("Daily verse notifications off");
      } else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          setPush("off");
          toast("Notifications are blocked in your browser settings");
          return;
        }
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidKey) });
        await subscribePush(sub.toJSON(), Intl.DateTimeFormat().resolvedOptions().timeZone);
        setPush("on");
        toast("You’ll receive the Verse of the Day each morning");
      }
    } catch (e) {
      console.error(e);
      setPush("off");
      toast("Couldn’t change notifications on this device");
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm("Delete your account and all saved verses and reflections? This cannot be undone.")) return;
    const { error } = await authClient.deleteUser({ callbackURL: "/" });
    if (error) {
      toast(error.message ?? "Couldn’t delete account");
      return;
    }
    router.push("/");
    router.refresh();
  };

  const row = "glass rounded-3xl p-5";
  const isIOS = typeof navigator !== "undefined" && /iPhone|iPad/.test(navigator.userAgent);
  const standalone = typeof window !== "undefined" && window.matchMedia("(display-mode: standalone)").matches;

  return (
    <div className="flex flex-col gap-4">
      <section className={row}>
        <h3 className="font-serif text-xl text-parchment">Translation</h3>
        <p className="mb-3 text-sm text-parchment-dim">Choose the Bible version verses are drawn from.</p>
        <select
          value={bibleId}
          onChange={(e) => saveBible(e.target.value)}
          disabled={!bibles}
          className="focus-ring w-full rounded-2xl border border-white/10 bg-night/70 px-4 py-3 text-parchment focus:border-gold/50 focus:outline-none"
        >
          <option value="">Default{defaultId && bibles ? ` (${bibles.find((b) => b.id === defaultId)?.abbreviation ?? "KJV"})` : ""}</option>
          {bibles?.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.abbreviation})
            </option>
          ))}
        </select>
        {bibles && bibles.length === 0 && <p className="mt-2 text-xs text-ember">Couldn’t load translations right now.</p>}
      </section>

      <section className={row}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl text-parchment">Verse of the Day</h3>
            <p className="text-sm text-parchment-dim">A gentle notification each morning.</p>
          </div>
          <button
            role="switch"
            aria-checked={push === "on"}
            onClick={togglePush}
            disabled={push === "unsupported" || push === "busy"}
            className={`focus-ring relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-40 ${push === "on" ? "bg-gold" : "bg-white/15"}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-parchment shadow transition-all ${push === "on" ? "left-7" : "left-1"}`} />
          </button>
        </div>
        {push === "unsupported" && (
          <p className="mt-3 text-xs text-parchment-dim/70">
            {isIOS && !standalone
              ? "On iPhone, tap Share → “Add to Home Screen”, then open the app to enable notifications."
              : "Notifications aren’t available in this browser."}
          </p>
        )}
      </section>

      <section className={row}>
        <h3 className="mb-3 font-serif text-xl text-parchment">Your name</h3>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            className="focus-ring min-w-0 flex-1 rounded-2xl border border-white/10 bg-night/70 px-4 py-3 text-parchment focus:border-gold/50 focus:outline-none"
          />
          <button onClick={saveName} className="focus-ring rounded-2xl bg-gold/90 px-5 text-sm font-semibold text-night transition hover:bg-gold-soft">
            Save
          </button>
        </div>
        <p className="mt-3 text-xs text-parchment-dim/60">
          {user.email} · Timezone {timezone}
        </p>
      </section>

      <section className="rounded-3xl border border-ember/25 p-5">
        <h3 className="font-serif text-xl text-parchment">Delete account</h3>
        <p className="mb-3 text-sm text-parchment-dim">Permanently remove your account, saved verses and reflections.</p>
        <button onClick={deleteAccount} className="focus-ring rounded-full border border-ember/50 px-5 py-2 text-sm text-ember transition hover:bg-ember/10">
          Delete my account
        </button>
      </section>
    </div>
  );
}
