"use client";

import { AppWindowIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { setWindowMode, useWindowState } from "@/components/window/window-store";
import { cn } from "@/lib/utils";

/**
 * Tombol header mode floating window. Aktif: klik menu (sidebar, menubar, pencarian)
 * membuka halaman di window, bukan berpindah halaman. Hanya md ke atas.
 * Aktif = terisi warna primary; di header berwarna (Header Color) dibalik: isi sewarna
 * teks header dengan ikon sewarna permukaannya. Lencana menunjukkan jumlah window
 * terbuka, juga saat mode mati (window tersembunyi).
 */
export function WindowModeToggle() {
  const { enabled, windows } = useWindowState();
  const count = windows.length;
  const label = enabled
    ? "Turn off floating windows"
    : "Open menus in floating windows";

  return (
    <Button
      variant={enabled ? "default" : "ghost"}
      size="icon"
      aria-label={count > 0 ? `${label}, ${count} open` : label}
      title={label}
      aria-pressed={enabled}
      className={cn(
        "relative max-md:hidden",
        enabled &&
          "[[data-header-color]:not([data-header-color=white])_&]:bg-foreground [[data-header-color]:not([data-header-color=white])_&]:text-(--header-surface) [[data-header-color]:not([data-header-color=white])_&]:hover:bg-foreground/85",
      )}
      onClick={() => setWindowMode(!enabled)}
    >
      <AppWindowIcon />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[0.625rem] leading-none font-semibold text-white tabular-nums ring-2 ring-(--header-surface) dark:bg-zinc-100 dark:text-zinc-900"
        >
          {count}
        </span>
      )}
    </Button>
  );
}
