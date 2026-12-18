import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "./AuthForm";

export const metadata: Metadata = { title: "Log In / Sign Up" };

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-24">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,#3b2b18_0%,#17121f_45%,#0d0b14_80%)]" />
      <div className="god-rays pointer-events-none fixed inset-[-20%] -z-10" />
      <Suspense>
        <AuthForm googleEnabled={googleEnabled} />
      </Suspense>
    </main>
  );
}
