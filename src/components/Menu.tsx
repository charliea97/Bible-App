"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { signOut, useSession } from "@/lib/auth-client";
import { useToast } from "./Toast";
import { useAmbient } from "./AmbientMusic";
import { ambient } from "@/lib/client/ambient";

type Item = { label: string; href?: string; onClick?: () => void };

export function Menu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending } = useSession();
  const panelRef = useRef<HTMLDivElement>(null);
  const music = useAmbient();

  // Close on route change / Escape. Closing on navigation is the intended sync.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items: Item[] = [];
  if (pathname !== "/") items.push({ label: "Home", href: "/" });
  if (session) items.push({ label: "Profile", href: "/profile" });
  items.push({ label: "About", href: "/about" });
  if (session) {
    items.push({
      label: "Sign Out",
      onClick: async () => {
        await signOut();
        setOpen(false);
        toast("Signed out. Go in peace.");
        router.push("/");
        router.refresh();
      },
    });
  } else if (!isPending) {
    items.push({ label: "Log In / Sign Up", href: "/login" });
  }

  return (
    <>
      <button
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
        className="focus-ring fixed right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full text-parchment transition hover:bg-white/5 sm:right-6"
        style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <span className="relative block h-4 w-6">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute left-0 block h-[1.5px] w-6 rounded-full bg-parchment shadow-[0_1px_6px_rgba(0,0,0,0.6)]"
              initial={false}
              animate={
                open
                  ? i === 1
                    ? { opacity: 0, scaleX: 0.2 }
                    : { top: "50%", rotate: i === 0 ? 45 : -45, width: 24 }
                  : { top: `${i * 50}%`, rotate: 0, opacity: 1, scaleX: 1, width: i === 1 ? 16 : 24 }
              }
              style={{ translateY: "-50%", right: 0, left: "auto" }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          ))}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-night/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              id="site-menu"
              ref={panelRef}
              aria-label="Main"
              className="glass fixed right-3 z-50 w-64 overflow-hidden rounded-3xl p-2 shadow-2xl sm:right-5"
              style={{ top: "calc(max(0.75rem, env(safe-area-inset-top)) + 3.5rem)", transformOrigin: "top right" }}
              initial={{ opacity: 0, scale: 0.9, y: -8, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: -6, filter: "blur(6px)" }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              <ul className="flex flex-col">
                {items.map((item, i) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 + i * 0.05 }}
                  >
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="focus-ring block rounded-2xl px-5 py-3.5 font-serif text-xl tracking-wide text-parchment transition hover:bg-white/5 hover:text-gold-soft"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        onClick={item.onClick}
                        className="focus-ring block w-full rounded-2xl px-5 py-3.5 text-left font-serif text-xl tracking-wide text-parchment-dim transition hover:bg-white/5 hover:text-parchment"
                      >
                        {item.label}
                      </button>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="mx-2 my-1 border-t border-white/10" />
              <button
                role="switch"
                aria-checked={music.enabled}
                onClick={() => ambient.setEnabled(!music.enabled)}
                className="focus-ring flex w-full items-center justify-between rounded-2xl px-5 py-3 text-left text-parchment-dim transition hover:bg-white/5 hover:text-parchment"
              >
                <span className="flex items-center gap-3 font-serif text-lg tracking-wide">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                    <path d="M9 18V6l11-2v12" strokeLinejoin="round" />
                    <circle cx="6.5" cy="18" r="2.5" />
                    <circle cx="17.5" cy="16" r="2.5" />
                  </svg>
                  Music
                </span>
                <span className={`relative h-6 w-11 rounded-full transition ${music.enabled ? "bg-gold" : "bg-white/15"}`}>
                  <span className={`absolute top-1 h-4 w-4 rounded-full bg-parchment shadow transition-all ${music.enabled ? "left-6" : "left-1"}`} />
                </span>
              </button>
              {session && (
                <p className="truncate border-t border-white/10 px-5 pb-2 pt-3 text-xs text-parchment-dim/70">
                  Signed in as {session.user.name}
                </p>
              )}
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
