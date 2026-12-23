"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent } from "react";

import {
  SHELL_SHORTCUT_KEYS,
  WINDOW_MESSAGE,
  type WindowMessage,
} from "@/components/window/window-config";
import { useEmbedded } from "@/components/window/window-store";
import {
  PREFERENCES_CONFIG,
  parsePreference,
  type PreferenceKey,
} from "@/lib/preferences-config";
import { usePreferences } from "@/providers/preferences-provider";

// sidebarStyle tidak ikut: di dalam window tidak ada shell (lihat embedScript).
const mirroredPreferences = (
  ["themeMode", ...Object.keys(PREFERENCES_CONFIG.defaults)] as PreferenceKey[]
).filter((key) => key !== "sidebarStyle");

function post(message: WindowMessage) {
  window.parent.postMessage(message, window.location.origin);
}

function postLocation() {
  post({
    type: WINDOW_MESSAGE,
    kind: "location",
    url: window.location.pathname + window.location.search,
    // "Employee | Workspace" → "Employee".
    title: (document.title.split(" | ")[0] ?? "").trim(),
  });
}

/**
 * Sisi halaman di dalam floating window (tidak melakukan apa pun di halaman biasa).
 * Mengabari induk tentang halaman dan judul yang sedang tampil dan saat window diklik
 * (klik di dalam iframe tidak sampai ke induk), meneruskan shortcut shell, dan mengikuti
 * Preferences halaman induk.
 */
export function WindowBridge() {
  const embedded = useEmbedded();
  const pathname = usePathname();
  const { values, setPreference } = usePreferences();

  const followParent = useEffectEvent(() => {
    const parent = window.parent.document.documentElement.dataset;
    for (const key of mirroredPreferences) {
      const next = parsePreference(key, parent[key]);
      if (next !== values[key]) setPreference(key, next);
    }
  });

  useEffect(() => {
    if (embedded) postLocation();
  }, [embedded, pathname]);

  useEffect(() => {
    if (!embedded) return;
    followParent();
    const preferences = new MutationObserver(() => followParent());
    preferences.observe(window.parent.document.documentElement, {
      attributes: true,
    });
    // Judul dokumen menyusul setelah navigasi: kabari lagi saat <title> berubah.
    const title = new MutationObserver(postLocation);
    title.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    const onPointerDown = () => post({ type: WINDOW_MESSAGE, kind: "focus" });
    // Shortcut shell (pencarian ⌘K, sidebar ⌘B) ditangani halaman induk; ketikan di
    // dalam iframe tidak sampai ke sana.
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.shiftKey ||
        event.altKey ||
        !SHELL_SHORTCUT_KEYS.includes(key)
      ) {
        return;
      }
      // Di editor teks, ⌘B berarti tebal.
      if (
        key === "b" &&
        event.target instanceof HTMLElement &&
        event.target.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      post({
        type: WINDOW_MESSAGE,
        kind: "shortcut",
        key,
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
      });
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      preferences.disconnect();
      title.disconnect();
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [embedded]);

  return null;
}

