"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";

import { DiscardChangesDialog } from "@/components/discard-changes-dialog";
import { hasUnsavedChanges, leavingHref } from "@/hooks/use-unsaved-changes";

const GuardedNavigateContext = createContext<(href: string) => void>((href) =>
  window.location.assign(href),
);

/** Pengganti `router.push` yang meminta konfirmasi dulu bila ada isian belum disimpan. */
export const useGuardedNavigate = () => use(GuardedNavigateContext);

/**
 * Menahan perpindahan halaman selama ada isian yang dijaga `useUnsavedChanges`: klik link
 * di mana pun, dan `useGuardedNavigate`. Tombol Back/Forward browser tidak tertahan karena
 * App Router tidak menyediakan cara mencegahnya.
 */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element && event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = leavingHref(
        {
          href: link.href,
          target: link.target,
          download: link.hasAttribute("download"),
          opensWindow: link.hasAttribute("data-opens-window"),
        },
        window.location.href,
      );
      if (!href || !hasUnsavedChanges(window)) return;
      // Event tetap diteruskan (menu yang memuat link ikut menutup); next/link tidak
      // berpindah halaman bila default-nya sudah dicegah.
      event.preventDefault();
      setPendingHref(href);
    };
    // Fase capture: sebelum handler milik link berjalan.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  function navigate(href: string) {
    if (
      hasUnsavedChanges(window) &&
      leavingHref({ href }, window.location.href)
    )
      setPendingHref(href);
    else router.push(href);
  }

  return (
    <GuardedNavigateContext value={navigate}>
      {children}
      <DiscardChangesDialog
        open={pendingHref !== null}
        onOpenChange={(open) => {
          if (!open) setPendingHref(null);
        }}
        onDiscard={() => {
          setPendingHref(null);
          if (pendingHref) router.push(pendingHref);
        }}
      />
    </GuardedNavigateContext>
  );
}
