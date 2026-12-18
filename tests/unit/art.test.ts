import { describe, expect, it } from "vitest";
import { pickArt, type Art } from "@/lib/art";

const art = (id: string, books: string[], themes: Art["themes"]): Art => ({
  id, books, themes, title: id, artist: "", year: "", focal: "50% 50%",
  src: "", srcSm: "", thumb: "", blur: "", sourceUrl: "", license: "",
});

const pool = [art("a", ["JHN"], ["love"]), art("b", ["PSA"], ["peace"]), art("c", ["GEN"], ["faith"])];

describe("pickArt", () => {
  it("prefers same-book art", () => {
    expect(pickArt({ book: "PSA", topics: [] }, null, () => 0.1, pool)?.id).toBe("b");
  });
  it("falls back to topic match", () => {
    expect(pickArt({ book: "REV", topics: ["faith"] }, null, () => 0.7, pool)?.id).toBe("c");
  });
  it("never repeats the previous artwork", () => {
    for (let i = 0; i < 30; i++) expect(pickArt({ book: "PSA", topics: [] }, "b", Math.random, pool)?.id).not.toBe("b");
  });
  it("returns null with an empty pool", () => {
    expect(pickArt({ book: "PSA", topics: [] }, null, Math.random, [])).toBeNull();
  });
});
