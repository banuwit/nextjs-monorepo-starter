import { describe, expect, it } from "vitest";
import {
  parsePreference,
  PREFERENCES_CONFIG,
  preferenceGlassStyle,
  readPreferences,
} from "@/lib/preferences-config";

describe("glass preferences", () => {
  it("snaps to the slider steps and falls back on invalid values", () => {
    expect(parsePreference("glassOpacity", "72")).toBe(70);
    expect(parsePreference("glassBlur", 999)).toBe(40);
    for (const bad of ["", "abc", null, undefined])
      expect(parsePreference("glassBlur", bad)).toBe(
        PREFERENCES_CONFIG.defaults.glassBlur,
      );
  });

  it("keeps tinted surfaces dense enough for white text", () => {
    const style = preferenceGlassStyle({ glassOpacity: 40 });
    expect(style["--app-glass-opacity"]).toBe("40%");
    expect(style["--app-glass-opacity-tinted"]).toBe("80%");
  });
});

describe("readPreferences", () => {
  const cookie =
    "app_theme=dark; app_theme_style=glass; app_glass_blur=8; app_heading_font=inter";

  it("reads only the theme mode while persistence is off", () => {
    expect(readPreferences(cookie, false)).toMatchObject({
      themeMode: "dark",
      themeStyle: "default",
      headingFont: "geist",
    });
  });

  it("reads the other choices, except colors, while it is on", () => {
    expect(
      readPreferences(`${cookie}; app_primary_color=red`, true),
    ).toMatchObject({
      themeStyle: "glass",
      glassBlur: 8,
      headingFont: "inter",
      primaryColor: PREFERENCES_CONFIG.defaults.primaryColor,
    });
  });
});
