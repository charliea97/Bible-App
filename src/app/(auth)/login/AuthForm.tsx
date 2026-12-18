"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { signIn, signUp } from "@/lib/auth-client";
import { syncGuestFavoritesOnce } from "@/lib/client/guest-sync";

function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/profile";
}

export function AuthForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } =
      mode === "signup"
        ? await signUp.email({ name: name.trim(), email: email.trim(), password })
        : await signIn.email({ email: email.trim(), password });
    if (error) {
      setLoading(false);
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    // Merge guest hearts *before* navigating so the profile renders with them.
    await syncGuestFavoritesOnce().catch((e) => console.error("guest sync failed", e));
    router.push(next);
    router.refresh();
  };

  const google = async () => {
    setLoading(true);
    await signIn.social({ provider: "google", callbackURL: next });
  };

  const field =
    "focus-ring w-full rounded-2xl border border-white/10 bg-night/60 px-4 py-3.5 text-parchment placeholder:text-parchment-dim/40 focus:border-gold/50 focus:outline-none transition";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }}
      className="glass w-full max-w-sm rounded-[2rem] p-7 shadow-2xl sm:p-8"
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <svg viewBox="0 0 24 32" className="mb-4 h-10 w-8 drop-shadow-[0_0_14px_rgba(232,201,135,0.6)]" aria-hidden>
          <path d="M10 0h4v9h10v4H14v19h-4V13H0V9h10z" fill="#d4a857" />
        </svg>
        <AnimatePresence mode="wait">
          <motion.h1
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="font-serif text-3xl text-parchment"
          >
            {mode === "signup" ? "Begin your journey" : "Welcome back"}
          </motion.h1>
        </AnimatePresence>
        <p className="mt-1 text-sm text-parchment-dim">
          {mode === "signup" ? "Save verses, reflect, and discover your faith story." : "Your saved verses are waiting."}
        </p>
      </div>

      <div role="tablist" className="mb-6 grid grid-cols-2 rounded-full border border-white/10 bg-night/40 p-1 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`focus-ring relative rounded-full py-2 transition ${mode === m ? "text-night" : "text-parchment-dim hover:text-parchment"}`}
          >
            {mode === m && (
              <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
            )}
            <span className="relative font-medium">{m === "signin" ? "Log In" : "Sign Up"}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <label className="sr-only" htmlFor="name">Name</label>
              <input id="name" className={field} placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
            </motion.div>
          )}
        </AnimatePresence>
        <label className="sr-only" htmlFor="email">Email</label>
        <input id="email" type="email" className={field} placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="sr-only" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          className={field}
          placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <AnimatePresence>
          {error && (
            <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="px-1 text-sm text-ember">
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        <button
          type="submit"
          disabled={loading}
          className="focus-ring mt-2 rounded-full bg-gold py-3.5 font-semibold text-night shadow-[0_0_30px_rgba(212,168,87,0.3)] transition hover:bg-gold-soft disabled:opacity-50"
        >
          {loading ? "One moment…" : mode === "signup" ? "Create account" : "Log in"}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-parchment-dim/50">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>
          <button
            onClick={google}
            disabled={loading}
            className="focus-ring flex w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-3 text-sm font-medium text-parchment transition hover:bg-white/10 disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" />
            </svg>
            Continue with Google
          </button>
        </>
      )}
    </motion.div>
  );
}
