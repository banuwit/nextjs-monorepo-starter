import { useEffect } from "react";

/** Ditanyakan mode floating window ke halaman di dalam window sebelum window ditutup. */
const UNSAVED_CHECK_EVENT = "app:unsaved-check";

/**
 * Pasang di halaman yang punya isian belum disimpan: browser meminta konfirmasi
 * sebelum halaman dimuat ulang/ditutup, dan floating window sebelum window ditutup.
 */
export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: Event) => event.preventDefault();
    window.addEventListener("beforeunload", prevent);
    window.addEventListener(UNSAVED_CHECK_EVENT, prevent);
    return () => {
      window.removeEventListener("beforeunload", prevent);
      window.removeEventListener(UNSAVED_CHECK_EVENT, prevent);
    };
  }, [dirty]);
}

/** True bila halaman di `target` (mis. isi iframe) menahan perubahan lewat useUnsavedChanges. */
export function hasUnsavedChanges(target: EventTarget | null | undefined) {
  try {
    return !(
      target?.dispatchEvent(new Event(UNSAVED_CHECK_EVENT, { cancelable: true })) ??
      true
    );
  } catch {
    // Iframe sudah berpindah ke origin lain: tidak ada isian aplikasi di dalamnya.
    return false;
  }
}
