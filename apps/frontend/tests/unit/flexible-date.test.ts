import { describe, expect, it } from "vitest";
import { parseFlexibleDate } from "@/utils/flexible-date";

describe("tanggal dari tempelan spreadsheet", () => {
  it.each([
    ["2026-11-23", "2026-11-23"],
    ["2026/1/5", "2026-01-05"],
    ["23/11/2026", "2026-11-23"],
    ["5-1-2026", "2026-01-05"],
    ["23.11.26", "2026-11-23"],
    ["11/23/2026", "2026-11-23"],
    ["23 Nov 2026", "2026-11-23"],
    ["23 November 2026", "2026-11-23"],
    ["1 Mei 2026", "2026-05-01"],
    ["23-Nov-26", "2026-11-23"],
    ["Nov 23, 2026", "2026-11-23"],
    ["  7 Agu 2026 ", "2026-08-07"],
  ])("%s → %s", (text, expected) => {
    expect(parseFlexibleDate(text)).toBe(expected);
  });

  it("angka ambigu dibaca hari lebih dulu", () => {
    expect(parseFlexibleDate("03/04/2026")).toBe("2026-04-03");
  });

  it.each([
    "",
    "besok",
    "31/02/2026",
    "2026-13-01",
    "32 Jan 2026",
    "12 Foo 2026",
    "45000",
  ])("%j ditolak", (text) => {
    expect(parseFlexibleDate(text)).toBeUndefined();
  });
});
