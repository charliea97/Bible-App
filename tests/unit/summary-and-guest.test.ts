import { describe, expect, it } from "vitest";
import { favoritesHash } from "@/lib/summary-hash";
import { dedupeFavorites } from "@/lib/client/guest-favorites";

describe("favoritesHash", () => {
  it("is order-independent and duplicate-insensitive", () => {
    expect(favoritesHash(["a:JHN.3.16", "a:PSA.23.1"])).toBe(favoritesHash(["a:PSA.23.1", "a:JHN.3.16", "a:JHN.3.16"]));
  });
  it("changes when favorites change", () => {
    expect(favoritesHash(["a:JHN.3.16"])).not.toBe(favoritesHash(["a:JHN.3.16", "a:ROM.8.28"]));
    expect(favoritesHash(["a:JHN.3.16"])).not.toBe(favoritesHash(["b:JHN.3.16"]));
  });
});

describe("dedupeFavorites", () => {
  it("dedupes by bible + verse", () => {
    const out = dedupeFavorites([
      { verseId: "JHN.3.16", bibleId: "x" },
      { verseId: "JHN.3.16", bibleId: "x" },
      { verseId: "JHN.3.16", bibleId: "y" },
    ]);
    expect(out).toHaveLength(2);
  });
});
