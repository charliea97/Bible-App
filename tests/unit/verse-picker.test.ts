import { describe, expect, it } from "vitest";
import { pickVerse, verseForDay } from "@/lib/verse-picker";
import { VERSES, TOPIC_KEYS, VERSE_IDS } from "@/data/verses";
import { VERSE_ID_RE } from "@/lib/types";

describe("curated verse library", () => {
  it("has well-formed, unique ids with at least one topic", () => {
    expect(VERSES.length).toBeGreaterThan(300);
    expect(VERSE_IDS.size).toBe(VERSES.length);
    for (const v of VERSES) {
      expect(v.id, v.id).toMatch(VERSE_ID_RE);
      expect(v.topics.length, v.id).toBeGreaterThan(0);
    }
  });

  it("covers every topic with a healthy pool", () => {
    for (const t of TOPIC_KEYS) {
      expect(VERSES.filter((v) => v.topics.includes(t)).length, t).toBeGreaterThanOrEqual(15);
    }
  });
});

describe("pickVerse", () => {
  it("filters by topic", () => {
    for (let i = 0; i < 50; i++) expect(pickVerse({ topic: "anxious" }).topics).toContain("anxious");
  });

  it("avoids excluded verses when alternatives exist", () => {
    const pool = VERSES.slice(0, 3);
    const exclude = [pool[0].id, pool[1].id];
    for (let i = 0; i < 20; i++) expect(pickVerse({ exclude }, Math.random, pool).id).toBe(pool[2].id);
  });

  it("falls back to the full pool if everything is excluded", () => {
    const pool = VERSES.slice(0, 2);
    const v = pickVerse({ exclude: pool.map((p) => p.id) }, () => 0, pool);
    expect(pool.map((p) => p.id)).toContain(v.id);
  });
});

describe("verseForDay", () => {
  it("is deterministic per day and varies across days", () => {
    expect(verseForDay("2026-12-17").id).toBe(verseForDay("2026-12-17").id);
    const ids = new Set(Array.from({ length: 30 }, (_, i) => verseForDay(`2026-01-${String(i + 1).padStart(2, "0")}`).id));
    expect(ids.size).toBeGreaterThan(20);
  });
});
