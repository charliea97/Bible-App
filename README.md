# Verselight

A verse for this moment, set against timeless sacred art. Press the **cross** for a new verse, the **heart** to save it, and reveal an AI-written reflection on your faith from your saved verses.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · Motion · Neon Postgres + Drizzle · Better Auth · API.Bible · OpenAI · Web Push · PWA

## Setup

1. `npm install`
2. Fill in `.env.local` (see `.env.example`). Generated secrets (auth, cron, VAPID) are already there; you add:
   - `DATABASE_URL`: Neon **pooled** connection string
   - `API_BIBLE_KEY`, plus `API_BIBLE_DEFAULT_BIBLE_ID` if your key doesn't include KJV
   - `OPENAI_API_KEY`
   - optionally `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`)
3. `npm run db:migrate` creates the tables in Neon.
4. `npm run dev` serves the app at http://localhost:3000.

## Scripts

| | |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright end-to-end tests (needs real keys and DB) |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run art:fetch` | Download public-domain artwork from Wikimedia Commons (`--refetch=id1,id2`) |
| `npm run icons` | Regenerate PWA icons |
| `npm run db:generate` | Create a migration after editing `src/lib/db/schema.ts` |

## Where things live

- `src/data/verses.ts`: curated verse library, tagged by topic (this drives the random picker and the mood picker)
- `src/data/art-manifest.ts` + `art.generated.json`: artwork metadata and resolved attribution
- `src/components/verse-stage/`: home experience (art backdrop, verse animation, cross and heart buttons, sheets)
- `src/app/api/`: verse, summary (OpenAI), TTS, share card (`/api/og`), push cron
- `public/sw.js`: service worker (offline fallback, art cache, push)

## Deploy (Vercel)

Add the env vars from `.env.local` to the project, setting `BETTER_AUTH_URL` to the production URL. `vercel.json` schedules the daily Verse of the Day push at 12:00 UTC.
