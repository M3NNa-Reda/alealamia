import { describe, expect, it } from "vitest";
import { markUtc } from "./utcDates";

describe("markUtc", () => {
  it("adds Z to a naive ISO time and leaves other values alone", () => {
    expect(markUtc("2026-12-20T18:35:00")).toBe("2026-12-20T18:35:00Z");
    expect(markUtc("2026-12-20T18:35:00.123")).toBe("2026-12-20T18:35:00.123Z");
    expect(markUtc("2026-12-20T18:35:00Z")).toBe("2026-12-20T18:35:00Z");
    expect(markUtc("2026-12-20T18:35:00+02:00")).toBe("2026-12-20T18:35:00+02:00");
    expect(markUtc("2026-12-20")).toBe("2026-12-20");
    expect(markUtc("hello")).toBe("hello");
    expect(markUtc(5)).toBe(5);
    expect(markUtc(null)).toBeNull();
  });

  it("walks nested objects and arrays", () => {
    expect(markUtc({ a: { createdAt: "2026-12-20T18:35:00" }, b: ["2026-12-20T09:00:00", 1] })).toEqual({
      a: { createdAt: "2026-12-20T18:35:00Z" },
      b: ["2026-12-20T09:00:00Z", 1],
    });
  });

  it("shows Cairo time once marked", () => {
    const shown = new Date(markUtc("2026-12-20T18:35:00")).toLocaleTimeString("en-GB", {
      timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit",
    });
    expect(shown).toBe("20:35");
  });
});
