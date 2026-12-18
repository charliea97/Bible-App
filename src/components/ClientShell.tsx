"use client";

import { Suspense, type ReactNode } from "react";
import { ToastProvider } from "./Toast";
import { GuestSync } from "./GuestSync";
import { ServiceWorker } from "./ServiceWorker";
import { Menu } from "./Menu";
import { AmbientMusic } from "./AmbientMusic";

export function ClientShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <Suspense>
        <Menu />
      </Suspense>
      {children}
      <GuestSync />
      <ServiceWorker />
      <AmbientMusic />
    </ToastProvider>
  );
}
