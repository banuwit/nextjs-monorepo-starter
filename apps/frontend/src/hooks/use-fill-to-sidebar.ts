"use client";

import { useFillViewport } from "@/hooks/use-fill-viewport";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/providers/preferences-provider";

/**
 * Makes a card end where the sidebar ends. Put `ref` and `className` on the card (a flex
 * column) and let the part that scrolls take the rest with `min-h-0 flex-1`.
 *
 * The floating sidebar stops 8px above the screen (the page padding is 16px, hence `-mb-2`);
 * inset and multi frame the page with an 8px margin outside that padding.
 */
export function useFillToSidebar(active = true) {
  const { sidebarStyle } = usePreferences().values;
  const ref = useFillViewport<HTMLDivElement>({
    cssVar: "--sidebar-fill-height",
    gap:
      sidebarStyle === "floating"
        ? 8
        : sidebarStyle === "inset" || sidebarStyle === "multi"
          ? 24
          : 16,
    minHeight: 512,
  });
  return {
    ref,
    className: active
      ? cn("h-(--sidebar-fill-height)", sidebarStyle === "floating" && "-mb-2")
      : undefined,
  };
}
