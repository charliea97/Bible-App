import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadProfile } from "@/lib/profile-data";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = { title: "Your Profile" };

export default function ProfilePage() {
  return (
    <main className="relative min-h-dvh">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_-10%,#3b2b18_0%,#17121f_40%,#0d0b14_75%)]" />
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}

async function ProfileContent() {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");
  const user = session.user as typeof session.user & { timezone?: string | null };
  const data = await loadProfile(user.id, user.timezone);
  return (
    <ProfileView
      user={{ name: user.name, email: user.email, image: user.image ?? null, createdAt: new Date(user.createdAt).toISOString() }}
      data={data}
      vapidKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null}
    />
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-5 pt-28">
      <div className="mx-auto h-20 w-20 rounded-full bg-white/5" />
      <div className="mx-auto mt-5 h-6 w-40 rounded bg-white/5" />
      <div className="mt-10 h-40 rounded-3xl bg-white/5" />
    </div>
  );
}
