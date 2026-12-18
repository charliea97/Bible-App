import type { Metadata } from "next";
import { OfflineVerses } from "./OfflineVerses";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center px-6 pb-16 pt-28">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_-10%,#3b2b18_0%,#17121f_40%,#0d0b14_75%)]" />
      <h1 className="font-serif text-4xl text-parchment">You’re offline</h1>
      <p className="mt-2 max-w-sm text-center text-sm text-parchment-dim">
        But His word remains. Here are verses you’ve recently received.
      </p>
      <OfflineVerses />
    </main>
  );
}
