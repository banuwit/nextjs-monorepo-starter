// WIT red, then the Tailwind palette in the order of https://tailwindcss.com/docs/colors.
const COLOR_OPTIONS = [
  "wit",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "mauve",
  "olive",
  "mist",
  "taupe",
] as const;

const SHELL_COLOR_OPTIONS = ["white", ...COLOR_OPTIONS] as const;

const FONT_OPTIONS = [
  "geist",
  "inter",
  "nunito",
  "roboto",
  "dm-sans",
  "manrope",
  "plus-jakarta-sans",
  "poppins",
  "raleway",
] as const;

export const PREFERENCE_OPTIONS = {
  themeMode: ["light", "dark", "system"],
  // "glass" = Glassmorphism: translucent, blurred surfaces over a Primary Color backdrop.
  themeStyle: ["default", "glass"],
  // `font` is the body font.
  font: FONT_OPTIONS,
  headingFont: FONT_OPTIONS,
  contentLayout: ["centered", "full-width"],
  sidebarStyle: ["sidebar", "inset", "floating", "header", "multi"],
  primaryColor: COLOR_OPTIONS,
  sidebarColor: SHELL_COLOR_OPTIONS,
  headerColor: SHELL_COLOR_OPTIONS,
  appBodyColor: COLOR_OPTIONS,
  borderRadius: ["none", "small", "medium", "large"],
  scale: ["small", "medium", "large"],
} as const;

// Glassmorphism sliders: blur in px, glass fill opacity in %. Values snap to `step`.
export const GLASS_RANGES = {
  glassBlur: { min: 0, max: 40, step: 2 },
  glassOpacity: { min: 40, max: 95, step: 5 },
} as const;

export type ChoicePreferenceKey = keyof typeof PREFERENCE_OPTIONS;
export type NumberPreferenceKey = keyof typeof GLASS_RANGES;
export type Preferences = {
  [K in ChoicePreferenceKey]: (typeof PREFERENCE_OPTIONS)[K][number];
} & { [K in NumberPreferenceKey]: number };
export type PreferenceKey = keyof Preferences;

export function isNumberPreference(
  key: PreferenceKey,
): key is NumberPreferenceKey {
  return key in GLASS_RANGES;
}

export const DEFAULT_THEME_MODE: Preferences["themeMode"] = "light";

export const PRIMARY_COLORS = {
  wit: {
    label: "WIT",
    // Darker than the logo red (#ed1c24), so white text on it passes AA (5.8:1).
    color: "#c9141b",
    foreground: "#fff",
    textLight: "#c9141b",
    textDark: "#ff5a5f",
  },
  blue: {
    label: "Blue",
    color: "oklch(54.6% 0.245 262.881)",
    foreground: "#fff",
    textLight: "oklch(48.8% 0.243 264.376)",
    textDark: "oklch(80.9% 0.105 251.813)",
  },
  indigo: {
    label: "Indigo",
    color: "oklch(51.1% 0.262 276.966)",
    foreground: "#fff",
    textLight: "oklch(45.7% 0.24 277.023)",
    textDark: "oklch(78.5% 0.115 274.713)",
  },
  violet: {
    label: "Violet",
    color: "oklch(54.1% 0.281 293.009)",
    foreground: "#fff",
    textLight: "oklch(49.1% 0.27 292.581)",
    textDark: "oklch(81.1% 0.111 293.571)",
  },
  emerald: {
    label: "Emerald",
    color: "oklch(59.6% 0.145 163.225)",
    foreground: "#000",
    textLight: "oklch(50.8% 0.118 165.612)",
    textDark: "oklch(84.5% 0.143 164.978)",
  },
  teal: {
    label: "Teal",
    color: "oklch(60% 0.118 184.704)",
    foreground: "#000",
    textLight: "oklch(51.1% 0.096 186.391)",
    textDark: "oklch(85.5% 0.138 181.071)",
  },
  orange: {
    label: "Orange",
    color: "oklch(64.6% 0.222 41.116)",
    foreground: "#000",
    textLight: "oklch(55.3% 0.195 38.402)",
    textDark: "oklch(83.7% 0.128 66.29)",
  },
  rose: {
    label: "Rose",
    color: "oklch(58.6% 0.253 17.585)",
    foreground: "#fff",
    textLight: "oklch(51.4% 0.222 16.935)",
    textDark: "oklch(81% 0.117 11.638)",
  },
  neutral: {
    label: "Neutral",
    color: "oklch(43.9% 0 0)",
    foreground: "#fff",
    textLight: "oklch(37.1% 0 0)",
    textDark: "oklch(87% 0 0)",
  },
  red: {
    label: "Red",
    color: "oklch(57.7% 0.245 27.325)",
    foreground: "#fff",
    textLight: "oklch(50.5% 0.213 27.518)",
    textDark: "oklch(80.8% 0.114 19.571)",
  },
  amber: {
    label: "Amber",
    color: "oklch(66.6% 0.179 58.318)",
    foreground: "#000",
    textLight: "oklch(55.5% 0.163 48.998)",
    textDark: "oklch(87.9% 0.169 91.605)",
  },
  yellow: {
    label: "Yellow",
    color: "oklch(68.1% 0.162 75.834)",
    foreground: "#000",
    textLight: "oklch(55.4% 0.135 66.442)",
    textDark: "oklch(90.5% 0.182 98.111)",
  },
  lime: {
    label: "Lime",
    color: "oklch(64.8% 0.2 131.684)",
    foreground: "#000",
    textLight: "oklch(53.2% 0.157 131.589)",
    textDark: "oklch(89.7% 0.196 126.665)",
  },
  green: {
    label: "Green",
    color: "oklch(62.7% 0.194 149.214)",
    foreground: "#000",
    textLight: "oklch(52.7% 0.154 150.069)",
    textDark: "oklch(87.1% 0.15 154.449)",
  },
  cyan: {
    label: "Cyan",
    color: "oklch(60.9% 0.126 221.723)",
    foreground: "#000",
    textLight: "oklch(52% 0.105 223.128)",
    textDark: "oklch(86.5% 0.127 207.078)",
  },
  sky: {
    label: "Sky",
    color: "oklch(58.8% 0.158 241.966)",
    foreground: "#000",
    textLight: "oklch(50% 0.134 242.749)",
    textDark: "oklch(82.8% 0.111 230.318)",
  },
  purple: {
    label: "Purple",
    color: "oklch(55.8% 0.288 302.321)",
    foreground: "#fff",
    textLight: "oklch(49.6% 0.265 301.924)",
    textDark: "oklch(82.7% 0.119 306.383)",
  },
  fuchsia: {
    label: "Fuchsia",
    color: "oklch(59.1% 0.293 322.896)",
    foreground: "#fff",
    textLight: "oklch(51.8% 0.253 323.949)",
    textDark: "oklch(83.3% 0.145 321.434)",
  },
  pink: {
    label: "Pink",
    color: "oklch(59.2% 0.249 0.584)",
    foreground: "#fff",
    textLight: "oklch(52.5% 0.223 3.958)",
    textDark: "oklch(82.3% 0.12 346.018)",
  },
  slate: {
    label: "Slate",
    color: "oklch(44.6% 0.043 257.281)",
    foreground: "#fff",
    textLight: "oklch(37.2% 0.044 257.287)",
    textDark: "oklch(86.9% 0.022 252.894)",
  },
  gray: {
    label: "Gray",
    color: "oklch(44.6% 0.03 256.802)",
    foreground: "#fff",
    textLight: "oklch(37.3% 0.034 259.733)",
    textDark: "oklch(87.2% 0.01 258.338)",
  },
  zinc: {
    label: "Zinc",
    color: "oklch(44.2% 0.017 285.786)",
    foreground: "#fff",
    textLight: "oklch(37% 0.013 285.805)",
    textDark: "oklch(87.1% 0.006 286.286)",
  },
  stone: {
    label: "Stone",
    color: "oklch(44.4% 0.011 73.639)",
    foreground: "#fff",
    textLight: "oklch(37.4% 0.01 67.558)",
    textDark: "oklch(86.9% 0.005 56.366)",
  },
  mauve: {
    label: "Mauve",
    color: "oklch(43.5% 0.029 321.78)",
    foreground: "#fff",
    textLight: "oklch(36.4% 0.029 323.89)",
    textDark: "oklch(86.5% 0.012 325.68)",
  },
  olive: {
    label: "Olive",
    color: "oklch(46.6% 0.025 107.3)",
    foreground: "#fff",
    textLight: "oklch(39.4% 0.023 107.4)",
    textDark: "oklch(88% 0.011 106.6)",
  },
  mist: {
    label: "Mist",
    color: "oklch(45% 0.017 213.2)",
    foreground: "#fff",
    textLight: "oklch(37.8% 0.015 216)",
    textDark: "oklch(87.2% 0.007 219.6)",
  },
  taupe: {
    label: "Taupe",
    color: "oklch(43.8% 0.017 39.3)",
    foreground: "#fff",
    textLight: "oklch(36.7% 0.016 35.7)",
    textDark: "oklch(86.8% 0.007 39.5)",
  },
} as const satisfies Record<
  Preferences["primaryColor"],
  {
    label: string;
    color: string;
    foreground: string;
    textLight: string;
    textDark: string;
  }
>;

export const SIDEBAR_COLORS = {
  wit: { label: "WIT", light: "#c9141b" },
  blue: { label: "Blue", light: "#1e40af" },
  indigo: { label: "Indigo", light: "#3730a3" },
  violet: { label: "Violet", light: "#5b21b6" },
  emerald: { label: "Emerald", light: "#065f46" },
  teal: { label: "Teal", light: "#115e59" },
  orange: { label: "Orange", light: "#9a3412" },
  rose: { label: "Rose", light: "#9f1239" },
  neutral: { label: "Neutral", light: "#262626" },
  white: { label: "White", light: "#ffffff", dark: "#0a0a0a" },
  gray: { label: "Gray", light: "#1f2937" },
  red: { label: "Red", light: "oklch(44.4% 0.177 26.899)" },
  amber: { label: "Amber", light: "oklch(47.3% 0.137 46.201)" },
  yellow: { label: "Yellow", light: "oklch(47.6% 0.114 61.907)" },
  lime: { label: "Lime", light: "oklch(45.3% 0.124 130.933)" },
  green: { label: "Green", light: "oklch(44.8% 0.119 151.328)" },
  cyan: { label: "Cyan", light: "oklch(45% 0.085 224.283)" },
  sky: { label: "Sky", light: "oklch(44.3% 0.11 240.79)" },
  purple: { label: "Purple", light: "oklch(43.8% 0.218 303.724)" },
  fuchsia: { label: "Fuchsia", light: "oklch(45.2% 0.211 324.591)" },
  pink: { label: "Pink", light: "oklch(45.9% 0.187 3.815)" },
  slate: { label: "Slate", light: "oklch(27.9% 0.041 260.031)" },
  zinc: { label: "Zinc", light: "oklch(27.4% 0.006 286.033)" },
  stone: { label: "Stone", light: "oklch(26.8% 0.007 34.298)" },
  mauve: { label: "Mauve", light: "oklch(26.3% 0.024 320.12)" },
  olive: { label: "Olive", light: "oklch(28.6% 0.016 107.4)" },
  mist: { label: "Mist", light: "oklch(27.5% 0.011 216.9)" },
  taupe: { label: "Taupe", light: "oklch(26.8% 0.011 36.5)" },
} as const satisfies Record<
  Preferences["sidebarColor"],
  { label: string; light: string; dark?: string }
>;

// Porsi warna asli saat Sidebar/Header Color dirender di mode gelap (sisanya hitam).
const DARK_MODE_COLOR_MIX = "55%";

// Tailwind's 50/950 shades for the app body; "wit" is the WIT canvas.
export const SURFACE_COLORS = {
  wit: { light: "#f1f0f1", dark: "#0d0d0f" },
  blue: {
    light: "oklch(97% 0.014 254.604)",
    dark: "oklch(28.2% 0.091 267.935)",
  },
  indigo: {
    light: "oklch(96.2% 0.018 272.314)",
    dark: "oklch(25.7% 0.09 281.288)",
  },
  violet: {
    light: "oklch(96.9% 0.016 293.756)",
    dark: "oklch(28.3% 0.141 291.089)",
  },
  emerald: {
    light: "oklch(97.9% 0.021 166.113)",
    dark: "oklch(26.2% 0.051 172.552)",
  },
  teal: {
    light: "oklch(98.4% 0.014 180.72)",
    dark: "oklch(27.7% 0.046 192.524)",
  },
  orange: {
    light: "oklch(98% 0.016 73.684)",
    dark: "oklch(26.6% 0.079 36.259)",
  },
  rose: {
    light: "oklch(96.9% 0.015 12.422)",
    dark: "oklch(27.1% 0.105 12.094)",
  },
  neutral: {
    light: "oklch(98.5% 0 0)",
    dark: "oklch(14.5% 0 0)",
  },
  red: {
    light: "oklch(97.1% 0.013 17.38)",
    dark: "oklch(25.8% 0.092 26.042)",
  },
  amber: {
    light: "oklch(98.7% 0.022 95.277)",
    dark: "oklch(27.9% 0.077 45.635)",
  },
  yellow: {
    light: "oklch(98.7% 0.026 102.212)",
    dark: "oklch(28.6% 0.066 53.813)",
  },
  lime: {
    light: "oklch(98.6% 0.031 120.757)",
    dark: "oklch(27.4% 0.072 132.109)",
  },
  green: {
    light: "oklch(98.2% 0.018 155.826)",
    dark: "oklch(26.6% 0.065 152.934)",
  },
  cyan: {
    light: "oklch(98.4% 0.019 200.873)",
    dark: "oklch(30.2% 0.056 229.695)",
  },
  sky: {
    light: "oklch(97.7% 0.013 236.62)",
    dark: "oklch(29.3% 0.066 243.157)",
  },
  purple: {
    light: "oklch(97.7% 0.014 308.299)",
    dark: "oklch(29.1% 0.149 302.717)",
  },
  fuchsia: {
    light: "oklch(97.7% 0.017 320.058)",
    dark: "oklch(29.3% 0.136 325.661)",
  },
  pink: {
    light: "oklch(97.1% 0.014 343.198)",
    dark: "oklch(28.4% 0.109 3.907)",
  },
  slate: {
    light: "oklch(98.4% 0.003 247.858)",
    dark: "oklch(12.9% 0.042 264.695)",
  },
  gray: {
    light: "oklch(98.5% 0.002 247.839)",
    dark: "oklch(13% 0.028 261.692)",
  },
  zinc: {
    light: "oklch(98.5% 0 0)",
    dark: "oklch(14.1% 0.005 285.823)",
  },
  stone: {
    light: "oklch(98.5% 0.001 106.423)",
    dark: "oklch(14.7% 0.004 49.25)",
  },
  mauve: {
    light: "oklch(98.5% 0 0)",
    dark: "oklch(14.5% 0.008 326)",
  },
  olive: {
    light: "oklch(98.8% 0.003 106.5)",
    dark: "oklch(15.3% 0.006 107.1)",
  },
  mist: {
    light: "oklch(98.7% 0.002 197.1)",
    dark: "oklch(14.8% 0.004 228.8)",
  },
  taupe: {
    light: "oklch(98.6% 0.002 67.8)",
    dark: "oklch(14.7% 0.004 49.3)",
  },
} as const satisfies Record<
  Preferences["primaryColor"],
  { light: string; dark: string }
>;

export function appBodyLightColor(color: Preferences["appBodyColor"]) {
  return SURFACE_COLORS[color].light;
}

export function preferenceColorStyle(
  key: "primaryColor" | "sidebarColor" | "headerColor" | "appBodyColor",
  color: Preferences["sidebarColor"],
): Record<string, string> {
  if (key === "sidebarColor" || key === "headerColor") {
    const prefix = key === "sidebarColor" ? "sidebar" : "header";
    return {
      [`--app-${prefix}-light`]: SIDEBAR_COLORS[color].light,
      // Mode gelap: warna dasar dicampur hitam agar otomatis lebih gelap.
      [`--app-${prefix}-dark`]:
        color === "white"
          ? SIDEBAR_COLORS[color].dark
          : `color-mix(in srgb, ${SIDEBAR_COLORS[color].light} ${DARK_MODE_COLOR_MIX}, black)`,
    };
  }
  const valid = parsePreference(key, color);
  if (key === "primaryColor") {
    const primary = PRIMARY_COLORS[valid];
    return {
      "--app-primary-light": primary.color,
      "--app-primary-dark": primary.color,
      "--app-primary-foreground": primary.foreground,
      "--app-primary-hover": `color-mix(in oklch, ${primary.color} 90%, ${primary.foreground === "#fff" ? "black" : "white"})`,
      "--app-primary-text-light": primary.textLight,
      "--app-primary-text-dark": primary.textDark,
    };
  }
  return {
    "--app-body-light": appBodyLightColor(valid),
    "--app-body-dark": SURFACE_COLORS[valid].dark,
  };
}

// Coloured sidebar/header glass never goes below this, so its white text stays above 4.5:1.
const GLASS_TINTED_MIN_OPACITY = 80;

// Inline variables read by the Glassmorphism rules in globals.css. Only the given values are
// returned, so one slider can be applied without touching the other. The two derived
// percentages are computed here because `max()` inside `color-mix()` is not safe to rely on.
export function preferenceGlassStyle(
  values: Partial<Pick<Preferences, NumberPreferenceKey>>,
): Record<string, string> {
  const style: Record<string, string> = {};
  if (values.glassBlur !== undefined)
    style["--app-glass-blur"] =
      `${parsePreference("glassBlur", values.glassBlur)}px`;
  if (values.glassOpacity !== undefined) {
    const opacity = parsePreference("glassOpacity", values.glassOpacity);
    style["--app-glass-opacity"] = `${opacity}%`;
    // Menus, dialogs and toasts: halfway to opaque, to stay readable over page content.
    style["--app-glass-opacity-strong"] =
      `${Math.max(GLASS_TINTED_MIN_OPACITY, Math.round((opacity + 100) / 2))}%`;
    style["--app-glass-opacity-tinted"] =
      `${Math.max(GLASS_TINTED_MIN_OPACITY, opacity)}%`;
  }
  return style;
}

export const PREFERENCES_CONFIG: {
  showPreferences: boolean;
  persistToCookie: boolean;
  defaults: Omit<Preferences, "themeMode">;
} = {
  showPreferences: true,
  // Theme is always saved; colors are never saved. Other preferences follow this flag.
  persistToCookie: false,
  defaults: {
    themeStyle: "default",
    glassBlur: 16,
    glassOpacity: 65,
    font: "geist",
    headingFont: "geist",
    contentLayout: "full-width",
    sidebarStyle: "sidebar",
    primaryColor: "blue",
    sidebarColor: "neutral",
    headerColor: "white",
    appBodyColor: "neutral",
    borderRadius: "medium",
    scale: "medium",
  },
};

const COOKIE_NAMES = {
  themeMode: "app_theme",
  themeStyle: "app_theme_style",
  glassBlur: "app_glass_blur",
  glassOpacity: "app_glass_opacity",
  font: "app_font",
  headingFont: "app_heading_font",
  contentLayout: "app_layout",
  sidebarStyle: "app_sidebar",
  primaryColor: null,
  sidebarColor: null,
  headerColor: null,
  appBodyColor: null,
  borderRadius: "app_radius",
  scale: "app_scale",
} as const;

function parseNumberPreference(key: NumberPreferenceKey, value: unknown) {
  const { min, max, step } = GLASS_RANGES[key];
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(number)) return PREFERENCES_CONFIG.defaults[key];
  const snapped = min + Math.round((number - min) / step) * step;
  return Math.min(max, Math.max(min, snapped));
}

export function parsePreference<K extends PreferenceKey>(
  key: K,
  value: unknown,
): Preferences[K] {
  if (isNumberPreference(key))
    return parseNumberPreference(key, value) as Preferences[K];
  const options: readonly unknown[] =
    PREFERENCE_OPTIONS[key as ChoicePreferenceKey];
  const defaults: Preferences = {
    themeMode: DEFAULT_THEME_MODE,
    ...PREFERENCES_CONFIG.defaults,
  };
  return options.includes(value) ? (value as Preferences[K]) : defaults[key];
}

export function readPreferences(
  cookieHeader: string,
  persist = PREFERENCES_CONFIG.persistToCookie,
): Preferences {
  const values: Preferences = {
    themeMode: DEFAULT_THEME_MODE,
    ...PREFERENCES_CONFIG.defaults,
  };

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  function read<K extends PreferenceKey>(key: K) {
    if (!COOKIE_NAMES[key] || (key !== "themeMode" && !persist)) return;
    const cookie = cookies.find((entry) =>
      entry.startsWith(`${COOKIE_NAMES[key]}=`),
    );
    try {
      values[key] = parsePreference(
        key,
        cookie && decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)),
      );
    } catch {
      // Malformed cookie values fall back independently to the configured default.
    }
  }
  for (const key of Object.keys(COOKIE_NAMES) as PreferenceKey[]) read(key);
  return values;
}

export function preferenceCookie<K extends PreferenceKey>(
  key: K,
  value: Preferences[K],
  persist = PREFERENCES_CONFIG.persistToCookie,
): string | null {
  if (!COOKIE_NAMES[key] || (key !== "themeMode" && !persist)) return null;
  return `${COOKIE_NAMES[key]}=${encodeURIComponent(parsePreference(key, value))}; Max-Age=31536000; Path=/; SameSite=Lax`;
}

// Runs before paint for the system theme and one-time migration from the old toggle.
export function preferencesBootScript(values: Preferences) {
  return `(function () {
    var values = ${JSON.stringify(values).replaceAll("<", "\\u003c")};
    try {
        var hasTheme = document.cookie.split(';').some(function (part) { return part.trim().startsWith('app_theme='); });
        if (!hasTheme) {
          var legacy = localStorage.getItem('theme');
          if (legacy === 'light' || legacy === 'dark') {
            values.themeMode = legacy;
            document.cookie = 'app_theme=' + legacy + '; Max-Age=31536000; Path=/; SameSite=Lax' + (window.location.protocol === 'https:' ? '; Secure' : '');
            localStorage.removeItem('theme');
          }
        }
    } catch {}
    var root = document.documentElement;
    root.setAttribute('data-theme-mode', values.themeMode);
    var dark = values.themeMode === 'dark' || (values.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
  })();`;
}
