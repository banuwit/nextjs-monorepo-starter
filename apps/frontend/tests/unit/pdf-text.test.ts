import { describe, expect, it } from "vitest";

import {
  hasUnsupportedCharacters,
  pdfSafe,
} from "@/features/rich-text-editor/utils/pdf-text";

describe("pdfSafe", () => {
  it("keeps Latin text and the punctuation the PDF font has", () => {
    const text = "Rapat – “tahap 2” … café";
    expect(pdfSafe(text)).toBe(text);
    expect(hasUnsupportedCharacters(text)).toBe(false);
  });

  it("replaces symbols the font lacks with readable text", () => {
    expect(pdfSafe("a → b ≥ c ✓\u200b")).toBe("a -> b >= c v");
    expect(hasUnsupportedCharacters("a → b\u200b")).toBe(false);
  });

  it("marks what it cannot show", () => {
    expect(pdfSafe("ok 😀 日本")).toBe("ok ? ??");
    expect(hasUnsupportedCharacters("ok 😀")).toBe(true);
  });
});
