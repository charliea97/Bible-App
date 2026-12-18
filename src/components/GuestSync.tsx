"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/lib/auth-client";
import { syncGuestFavoritesOnce } from "@/lib/client/guest-sync";
import { updateSettings } from "@/app/actions/settings";
import { useToast } from "./Toast";

/** When a guest signs in, merge their locally-saved hearts into the account. */
export function GuestSync() {
  const { data } = useSession();
  const toast = useToast();
  const ran = useRef<string | null>(null);

  useEffect(() => {
    const user = data?.user as { id: string; timezone?: string | null } | undefined;
    if (!user || ran.current === user.id) return;
    ran.current = user.id;

    // Keep the stored timezone in sync for streaks.
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && user.timezone !== tz) updateSettings({ timezone: tz }).catch(() => {});

    // Covers OAuth redirects; the email form syncs before navigating (see AuthForm).
    syncGuestFavoritesOnce()
      .then((added) => {
        if (added) toast(`${added} saved verse${added === 1 ? "" : "s"} added to your profile`);
      })
      .catch((e) => console.error("guest sync failed", e));
  }, [data, toast]);

  return null;
}
