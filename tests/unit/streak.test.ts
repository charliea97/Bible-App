import { describe, expect, it } from "vitest";
import { computeStreak, localDay } from "@/lib/streak";

describe("computeStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreak(["2026-12-15", "2026-12-16", "2026-12-17"], "2026-12-17")).toBe(3);
  });
  it("keeps the streak alive if today isn't logged yet", () => {
    expect(computeStreak(["2026-12-15", "2026-12-16"], "2026-12-17")).toBe(2);
  });
  it("breaks after a missed day", () => {
    expect(computeStreak(["2026-12-13", "2026-12-14", "2026-12-16", "2026-12-17"], "2026-12-17")).toBe(2);
    expect(computeStreak(["2026-12-14"], "2026-12-17")).toBe(0);
  });
  it("crosses month and year boundaries", () => {
    expect(computeStreak(["2025-12-31", "2026-01-01"], "2026-01-01")).toBe(2);
    expect(computeStreak(["2026-02-28", "2026-03-01"], "2026-03-01")).toBe(2);
  });
});

describe("localDay", () => {
  const instant = new Date("2026-12-17T03:30:00Z");
  it("respects timezones", () => {
    expect(localDay("UTC", instant)).toBe("2026-12-17");
    expect(localDay("America/New_York", instant)).toBe("2026-12-16");
    expect(localDay("Asia/Tokyo", instant)).toBe("2026-12-17");
  });
  it("falls back for invalid zones", () => {
    expect(localDay("Not/AZone", instant)).toBe("2026-12-17");
  });
});
