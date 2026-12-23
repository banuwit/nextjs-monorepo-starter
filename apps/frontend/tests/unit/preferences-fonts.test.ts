import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { PREFERENCE_OPTIONS } from "@/lib/preferences-config";

const read = (path: string) =>
  readFileSync(new URL(`../../src/app/${path}`, import.meta.url), "utf8");

it("loads and applies every font of the Preferences list", () => {
  const css = read("globals.css");
  const layout = read("layout.tsx");
  for (const font of PREFERENCE_OPTIONS.headingFont) {
    const name = font === "geist" ? "--font-geist-sans" : `--font-${font}`;
    expect(layout).toContain(`variable: "${name}"`);
    expect(css).toContain(
      `[data-heading-font="${font}"] {\n  --app-heading-font: var(${name})`,
    );
    // Geist is the default body font, set on :root.
    expect(css).toContain(
      font === "geist"
        ? `--app-font: var(${name})`
        : `[data-font="${font}"] {\n  --app-font: var(${name})`,
    );
  }
});
