import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { ARTWORKS } from "@/lib/art";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main className="relative min-h-dvh px-6 pb-24 pt-28">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_-10%,#3b2b18_0%,#17121f_40%,#0d0b14_75%)]" />
      <article className="mx-auto max-w-2xl">
        <svg viewBox="0 0 24 32" className="mx-auto mb-6 h-12 w-9 drop-shadow-[0_0_16px_rgba(232,201,135,0.6)]" aria-hidden>
          <path d="M10 0h4v9h10v4H14v19h-4V13H0V9h10z" fill="#d4a857" />
        </svg>
        <h1 className="text-center font-serif text-5xl text-parchment">{SITE.name}</h1>
        <p className="mt-3 text-center font-serif text-xl italic text-gold-soft">“Your word is a lamp to my feet and a light to my path.”</p>
        <p className="text-center text-xs uppercase tracking-[0.3em] text-parchment-dim/60">Psalm 119:105</p>

        <div className="mt-12 space-y-6 font-serif text-xl leading-relaxed text-parchment/90">
          <p>
            {SITE.name} is a quiet place to meet scripture. Press the cross and receive a verse for this moment, set against a
            masterpiece of sacred art. When a verse speaks to you, hold onto it with the heart.
          </p>
          <p>
            Over time, the verses you save begin to tell a story. On your profile, you can reveal a gentle reflection on the shape of
            your faith: what you seem to be seeking, carrying and celebrating. It’s not a verdict, only an invitation to look closer.
          </p>
          <p>
            You can also choose what’s on your heart (anxious, grateful, grieving and more), listen to verses read aloud, write
            private reflections, share verses as beautiful cards, and receive a Verse of the Day each morning.
          </p>
        </div>

        <h2 className="mt-16 font-serif text-3xl text-parchment">Credits</h2>
        <ul className="mt-4 space-y-2 text-sm text-parchment-dim">
          <li>Scripture text provided by API.Bible. Copyright for each translation is shown beneath every verse.</li>
          <li>Faith summaries and narration are generated with OpenAI. Please hold them lightly; they’re reflections, not revelation.</li>
          <li>Artwork is in the public domain, via Wikimedia Commons:</li>
        </ul>
        <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-parchment-dim/80 sm:grid-cols-2">
          {ARTWORKS.map((a) => (
            <li key={a.id}>
              <a href={a.sourceUrl} target="_blank" rel="noreferrer" className="hover:text-gold-soft">
                <span className="italic">{a.title}</span> · {a.artist}, {a.year}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-16 text-center">
          <Link href="/" className="focus-ring inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-night transition hover:bg-gold-soft">
            Receive a verse
          </Link>
        </div>
      </article>
    </main>
  );
}
