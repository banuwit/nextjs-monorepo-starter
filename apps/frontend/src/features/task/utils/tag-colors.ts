import type { TagColor } from "../types/task";

/**
 * Classes of a tag color from the Tailwind palette (https://tailwindcss.com/docs/colors).
 * Written out in full so Tailwind keeps them. Badge: 50 background, 700 text, 200 border in
 * light mode; 950 background, 300 text, 900 border in dark mode (same steps as `StatusBadge`).
 */
export const tagColorClasses: Record<TagColor, { badge: string; dot: string }> =
  {
    red: {
      badge:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
      dot: "bg-red-500",
    },
    orange: {
      badge:
        "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300",
      dot: "bg-orange-500",
    },
    amber: {
      badge:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
      dot: "bg-amber-500",
    },
    yellow: {
      badge:
        "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300",
      dot: "bg-yellow-500",
    },
    lime: {
      badge:
        "border-lime-200 bg-lime-50 text-lime-700 dark:border-lime-900 dark:bg-lime-950 dark:text-lime-300",
      dot: "bg-lime-500",
    },
    green: {
      badge:
        "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300",
      dot: "bg-green-500",
    },
    emerald: {
      badge:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
      dot: "bg-emerald-500",
    },
    teal: {
      badge:
        "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300",
      dot: "bg-teal-500",
    },
    cyan: {
      badge:
        "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950 dark:text-cyan-300",
      dot: "bg-cyan-500",
    },
    sky: {
      badge:
        "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
      dot: "bg-sky-500",
    },
    blue: {
      badge:
        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
      dot: "bg-blue-500",
    },
    indigo: {
      badge:
        "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300",
      dot: "bg-indigo-500",
    },
    violet: {
      badge:
        "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
      dot: "bg-violet-500",
    },
    purple: {
      badge:
        "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-900 dark:bg-purple-950 dark:text-purple-300",
      dot: "bg-purple-500",
    },
    fuchsia: {
      badge:
        "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-300",
      dot: "bg-fuchsia-500",
    },
    pink: {
      badge:
        "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-900 dark:bg-pink-950 dark:text-pink-300",
      dot: "bg-pink-500",
    },
    rose: {
      badge:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
      dot: "bg-rose-500",
    },
    slate: {
      badge:
        "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-900 dark:bg-slate-950 dark:text-slate-300",
      dot: "bg-slate-500",
    },
    gray: {
      badge:
        "border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-900 dark:bg-gray-950 dark:text-gray-300",
      dot: "bg-gray-500",
    },
    zinc: {
      badge:
        "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-900 dark:bg-zinc-950 dark:text-zinc-300",
      dot: "bg-zinc-500",
    },
    neutral: {
      badge:
        "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-900 dark:bg-neutral-950 dark:text-neutral-300",
      dot: "bg-neutral-500",
    },
    stone: {
      badge:
        "border-stone-200 bg-stone-50 text-stone-700 dark:border-stone-900 dark:bg-stone-950 dark:text-stone-300",
      dot: "bg-stone-500",
    },
  };

export type { TagColor };

export const TAG_COLORS = Object.keys(tagColorClasses) as TagColor[];

/** Readable name of a color for labels, e.g. "Sky". */
export const tagColorName = (color: TagColor) =>
  color[0]!.toUpperCase() + color.slice(1);

/** Colors handed to new tags in turn, so neighbouring tags differ; greys come last. */
const ROTATION = TAG_COLORS.filter(
  (color) => !["slate", "gray", "zinc", "neutral", "stone"].includes(color),
);

export function nextTagColor(existing: number): TagColor {
  return ROTATION[existing % ROTATION.length] ?? "slate";
}
