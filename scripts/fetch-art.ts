/**
 * Downloads public-domain artwork from Wikimedia Commons for each ART_SEED,
 * converts to WebP (1920w + 828w), and writes src/data/art.generated.json
 * with resolved attribution. Only files whose license metadata indicates
 * public domain / CC0 are accepted.
 *
 *   npx tsx scripts/fetch-art.ts            # fetch missing
 *   npx tsx scripts/fetch-art.ts --force    # refetch all
 */
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ART_SEEDS } from "../src/data/art-manifest";

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "art");
const JSON_PATH = path.join(ROOT, "src", "data", "art.generated.json");
const UA = "VerseLightArtFetcher/1.0 (personal open-source project; contact via GitHub)";
const force = process.argv.includes("--force");
const refetch = new Set(
  (process.argv.find((a) => a.startsWith("--refetch="))?.slice(10) ?? "").split(",").filter(Boolean),
);

type Resolved = {
  id: string;
  file: string;
  sourceUrl: string;
  license: string;
  width: number;
  height: number;
  blur: string;
};

type CommonsPage = {
  title: string;
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    width: number;
    height: number;
    mime: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
};

function isPublicDomain(meta: Record<string, { value: string }> = {}) {
  const lic = `${meta.LicenseShortName?.value ?? ""} ${meta.License?.value ?? ""} ${meta.Copyrighted?.value ?? ""}`.toLowerCase();
  return /public domain|no restrictions|^pd|\bpd\b|pd-|cc0|copyrighted.*false/.test(lic) || meta.Copyrighted?.value === "False";
}

async function search(query: string): Promise<CommonsPage[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `${query.normalize("NFC")} filetype:bitmap`,
    gsrlimit: "8",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1920",
    iiextmetadatafilter: "LicenseShortName|License|Copyrighted",
    origin: "*",
  });
  type SearchJson = { error?: { code: string }; query?: { pages?: Record<string, CommonsPage & { index: number }> } };
  let json: SearchJson = {};
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await politeFetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    json = (await res.json()) as SearchJson;
    if (!json.error) break;
    // e.g. cirrussearch-too-busy-error comes back as HTTP 200
    const wait = 10000 * 2 ** attempt;
    console.log(`  … ${json.error.code}, waiting ${wait / 1000}s`);
    await sleep(wait);
  }
  if (json.error) throw new Error(json.error.code);
  return Object.values(json.query?.pages ?? {}).sort((a, b) => a.index - b.index);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sequential, rate-limited fetch with exponential backoff on 429/5xx. */
async function politeFetch(url: string, attempt = 0): Promise<Response> {
  await sleep(1500);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if ((res.status === 429 || res.status >= 500) && attempt < 5) {
    const wait = Number(res.headers.get("retry-after")) * 1000 || 15000 * 2 ** attempt;
    console.log(`  … ${res.status}, waiting ${Math.round(wait / 1000)}s`);
    await sleep(wait);
    return politeFetch(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url.slice(0, 80)}`);
  return res;
}

async function exists(p: string) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  let existing: Resolved[] = [];
  try {
    existing = JSON.parse(await readFile(JSON_PATH, "utf8"));
  } catch {}
  const byId = new Map(existing.map((e) => [e.id, e]));

  for (const seed of ART_SEEDS) {
    const lg = path.join(OUT_DIR, `${seed.id}.webp`);
    if (!force && !refetch.has(seed.id) && byId.has(seed.id) && (await exists(lg))) {
      console.log(`✓ ${seed.id} (cached)`);
      continue;
    }
    try {
      const pages = await search(seed.query);
      const pick = pages.find((p) => {
        const ii = p.imageinfo?.[0];
        const titleOk = !seed.must || seed.must.some((m) => p.title.toLowerCase().includes(m.toLowerCase()));
        return ii && titleOk && /jpeg|png|tiff/.test(ii.mime) && ii.width >= 900 && isPublicDomain(ii.extmetadata);
      });
      if (!pick) {
        const top = pages[0]?.imageinfo?.[0];
        console.warn(
          `✗ ${seed.id}: no public-domain match for "${seed.query}" (${pages.length} results; top: ${pages[0]?.title ?? "-"} ${top?.width ?? ""}px, license "${top?.extmetadata?.LicenseShortName?.value ?? "?"}")`,
        );
        continue;
      }
      const ii = pick.imageinfo![0];
      const imgRes = await politeFetch(ii.thumburl ?? ii.url);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      const base = sharp(buf).rotate();
      const meta = await base.metadata();
      await base.clone().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 78 }).toFile(lg);
      await base.clone().resize({ width: 828, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(OUT_DIR, `${seed.id}-sm.webp`));
      await base.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(OUT_DIR, `${seed.id}-thumb.webp`));
      const blurBuf = await base.clone().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
      byId.set(seed.id, {
        id: seed.id,
        file: `/art/${seed.id}.webp`,
        sourceUrl: ii.descriptionurl,
        license: ii.extmetadata?.LicenseShortName?.value ?? "Public domain",
        width: Math.min(meta.width ?? 1920, 1920),
        height: Math.round(((meta.height ?? 1080) * Math.min(meta.width ?? 1920, 1920)) / (meta.width ?? 1920)),
        blur: `data:image/webp;base64,${blurBuf.toString("base64")}`,
      });
      console.log(`✓ ${seed.id} ← ${pick.title}`);
    } catch (e) {
      console.warn(`✗ ${seed.id}: ${(e as Error).message}`);
    }
  }

  const ordered = ART_SEEDS.map((s) => byId.get(s.id)).filter(Boolean);
  await writeFile(JSON_PATH, JSON.stringify(ordered, null, 2) + "\n");
  console.log(`\nWrote ${ordered.length}/${ART_SEEDS.length} artworks to ${path.relative(ROOT, JSON_PATH)}`);
}

main();
