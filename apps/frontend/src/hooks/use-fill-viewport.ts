"use client";

import { useLayoutEffect, useState } from "react";

function write(element: HTMLElement, value: string, cssVar?: string) {
  if (cssVar) element.style.setProperty(cssVar, value);
  else element.style.height = value;
}

/**
 * Sizes an element so it reaches the bottom of the screen: its height is the screen height minus
 * its distance from the top of the page, `gap` (the page's bottom padding), and the bars at the
 * bottom of the shell (mobile navigation, window taskbar), never below `minHeight`. Re-measured when the window or the content above it changes (e.g. an alert shows).
 * The height is written to the element's style, so measuring never re-renders the page. With
 * `cssVar` (e.g. `--fill-height`) the height goes to that custom property instead, which the
 * element's descendants read (e.g. a data grid's `scrollHeight`).
 *
 * Returns a callback ref, so an element that mounts later (e.g. after an empty state) is measured too.
 */
export function useFillViewport<T extends HTMLElement>({
  gap = 16,
  minHeight = 448,
  cssVar,
}: { gap?: number; minHeight?: number; cssVar?: string } = {}) {
  const [element, setElement] = useState<T | null>(null);

  useLayoutEffect(() => {
    if (!element) return;
    const update = () => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      const value = `max(${minHeight}px, calc(100svh - ${Math.round(top + gap)}px - var(--mobile-nav-height) - var(--window-taskbar-height, 0px)))`;
      write(element, value, cssVar);
    };
    update();
    // Content above the element moves it; the body resizes when that happens.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [element, gap, minHeight, cssVar]);

  return setElement;
}
