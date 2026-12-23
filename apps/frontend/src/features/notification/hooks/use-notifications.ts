"use client";

import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

import { initialNotifications } from "@/mocks/notification.mock";

// Pratinjau frontend-only: daftar dari mock, ID yang sudah dibaca di localStorage.
// Saat API tersedia, ganti isi hook ini tanpa mengubah komponen.
const storageKey = "workspace-notifications-read-v1";
const changedEvent = "notifications-changed";
const idsSchema = z.array(z.string());

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, notify);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function parse(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    return idsSchema.parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveReadIds(ids: string[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Penyimpanan diblokir: notifikasi tetap tampil belum dibaca.
  }
  window.dispatchEvent(new Event(changedEvent));
}

export function useNotifications() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const notifications = useMemo(() => {
    const readIds = new Set(parse(raw));
    return initialNotifications.map((item) => ({
      ...item,
      read: item.read || readIds.has(item.id),
    }));
  }, [raw]);

  return {
    notifications,
    // Nol sampai status baca di browser diketahui, supaya lencana tidak berkedip.
    unreadCount:
      raw === undefined ? 0 : notifications.filter((item) => !item.read).length,
    markRead(id: string) {
      const ids = parse(snapshot());
      if (!ids.includes(id)) saveReadIds([...ids, id]);
    },
    markAllRead() {
      saveReadIds(notifications.map((item) => item.id));
    },
  };
}
