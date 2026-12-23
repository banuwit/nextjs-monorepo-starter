import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

// The Glassmorphism block in globals.css must never leak into the Default theme: every rule in
// it has to be scoped to `data-theme-style="glass"`.
const MARKER = "Glassmorphism theme (Preferences > Theme > Glassmorphism)";
const SCOPE = ':root[data-theme-style="glass"]';
const DARK_SCOPE = ':root.dark[data-theme-style="glass"]';

function glassBlock() {
  const css = readFileSync(
    fileURLToPath(new URL("../../src/app/globals.css", import.meta.url)),
    "utf8",
  );
  const start = css.indexOf(MARKER);
  if (start < 0)
    throw new Error("Glassmorphism block not found in globals.css");
  // From the end of the banner comment to the end of the file, without comments.
  return css
    .slice(css.indexOf("*/", start) + 2)
    .replace(/\/\*[\s\S]*?\*\//g, "");
}

// Splits a selector list on the commas that are not inside `:is(...)` and the like.
function splitSelectors(list: string) {
  const selectors: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of list) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      selectors.push(current);
      current = "";
    } else current += char;
  }
  selectors.push(current);
  return selectors.map((selector) => selector.replace(/\s+/g, " ").trim());
}

// Every style rule's selector: the text before a `{` that is not an at-rule.
function ruleSelectors(css: string) {
  const selectors: string[] = [];
  let prelude = "";
  for (const char of css) {
    if (char === "{") {
      const text = prelude.trim();
      if (text && !text.startsWith("@"))
        selectors.push(...splitSelectors(text));
      prelude = "";
    } else if (char === "}" || char === ";") prelude = "";
    else prelude += char;
  }
  return selectors;
}

describe("Glassmorphism CSS block", () => {
  it("is the last block and applies on screen only", () => {
    expect(glassBlock().trimStart().startsWith("@media screen")).toBe(true);
  });

  it("scopes every rule to the glass theme", () => {
    const selectors = ruleSelectors(glassBlock());
    expect(selectors.length).toBeGreaterThan(20);
    const leaking = selectors.filter(
      (selector) =>
        !selector.startsWith(SCOPE) && !selector.startsWith(DARK_SCOPE),
    );
    expect(leaking).toEqual([]);
  });
});
