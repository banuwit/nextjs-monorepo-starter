import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `href` with the query the user last had there, so going back to a list keeps its filters and
 * page. Browsers without the Navigation API get the plain `href`.
 */
export function useReturnHref(href: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (!("navigation" in window)) return href;
      const { navigation } = window;
      const index = navigation.currentEntry?.index ?? -1;
      // The current entry counts too: this can run just before the new page is added.
      for (const entry of navigation
        .entries()
        .slice(0, index + 1)
        .reverse()) {
        if (!entry.url) continue;
        const { pathname, search } = new URL(entry.url);
        if (pathname === href) return pathname + search;
      }
      return href;
    },
    () => href,
  );
}
