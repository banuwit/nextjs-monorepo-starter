"use client";

import { AppWindowIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  type NavigationItem,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AppWindow } from "@/components/window/app-window";
import { MAX_WINDOWS } from "@/components/window/window-config";
import { type Size, type Snap, snapRect } from "@/components/window/window-geometry";
import { WindowTaskbar } from "@/components/window/window-taskbar";
import {
  clearWindowLimit,
  closeWindow,
  setWorkspaceSize,
  useWindowModeActive,
  useWindowState,
} from "@/components/window/window-store";
import { hasUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { cn } from "@/lib/utils";

/** Ikon tiap URL menu; sub menu tanpa ikon memakai ikon induknya. */
function collectIcons(
  items: NavigationItem[],
  inherited: ReactNode,
  icons: Map<string, ReactNode>,
) {
  for (const item of items) {
    const icon = item.icon ?? inherited;
    icons.set(item.url, icon);
    if (item.items) collectIcons(item.items, icon, icons);
  }
  return icons;
}

/**
 * Area kerja mode floating window, dipasang di kolom konten tepat di bawah header (gaya Multi: di samping panel menu).
 * Jangkar sticky setinggi 0 membuat area mengikuti lebar konten (sidebar dibuka/diciutkan,
 * gaya sidebar apa pun) tanpa mengukur, dan tetap di tempat saat halaman di belakangnya
 * di-scroll. Area = seluruh area konten di atas taskbar: window yang ditempel atau
 * di-maximize menutupnya penuh. Taskbar tampil selama ada window. Hanya md ke atas.
 */
export function WindowLayer() {
  const { windows, limitReached } = useWindowState();
  const active = useWindowModeActive();
  const navigation = useAppNavigation();
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<Size | null>(null);
  const [gesture, setGesture] = useState<{ snap: Snap | null } | null>(null);
  /** Window yang ditutup selagi punya isian belum disimpan: menunggu konfirmasi. */
  const [closing, setClosing] = useState<string | null>(null);
  // Area sedang berubah ukuran: animasi posisi window dimatikan agar tidak tertinggal.
  const [resizing, setResizing] = useState(false);
  // Iframe baru dimuat setelah mode pernah aktif; sesudah itu mode mati hanya
  // menyembunyikan layer, jadi halaman di dalam window tidak dimuat ulang.
  const [mounted, setMounted] = useState(false);
  if (active && !mounted) setMounted(true);

  useEffect(() => {
    const element = areaRef.current;
    if (!element) return;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      // Layer tersembunyi melaporkan 0×0: pertahankan ukuran terakhir.
      if (!width || !height) return;
      const size = { w: width, h: height };
      setArea(size);
      setWorkspaceSize(size);
      setResizing(true);
      clearTimeout(settle);
      settle = setTimeout(() => setResizing(false), 200);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(settle);
    };
  }, [mounted]);

  useEffect(() => {
    if (!limitReached) return;
    const timer = setTimeout(clearWindowLimit, 5000);
    return () => clearTimeout(timer);
  }, [limitReached]);

  if (!mounted) return null;

  function requestClose(id: string) {
    const frame = areaRef.current?.querySelector<HTMLIFrameElement>(
      `iframe[data-app-window="${id}"]`,
    );
    if (hasUnsavedChanges(frame?.contentWindow)) setClosing(id);
    else closeWindow(id);
  }

  const icons = new Map<string, ReactNode>();
  for (const section of navigation) collectIcons(section.items, section.icon, icons);
  // Urutan DOM mengikuti urutan dibuka (mengurutkan ulang iframe akan memuatnya ulang);
  // urutan tumpuk hanya lewat z-index.
  const order = [...windows].sort((a, b) => a.z - b.z).map((item) => item.id);
  // Window aktif: paling depan di antara yang tidak di-minimize.
  const focusedId = order
    .filter((id) => !windows.find((item) => item.id === id)?.minimized)
    .at(-1);
  const hint = limitReached
    ? `You can open up to ${MAX_WINDOWS} windows. Close one to open another.`
    : windows.length === 0
      ? "Window mode is on. Pick a menu to open it in a window."
      : null;

  return (
    <div
      data-slot="window-layer"
      // SidebarInset memberi ruang bawah setinggi taskbar (lihat globals.css).
      data-taskbar={active && windows.length > 0 ? "" : undefined}
      className={cn(
        "pointer-events-none sticky top-(--app-shell-height) z-40 h-0 max-md:hidden",
        !active && "hidden",
      )}
    >
      <div className="absolute inset-x-0 top-0 flex h-[calc(100dvh-var(--app-shell-height)-var(--app-shell-margin))] flex-col">
        <div
          ref={areaRef}
          data-gesture={gesture ? "" : undefined}
          data-resizing={resizing ? "" : undefined}
          // overflow-clip: pegangan resize window di tepi tidak menambah lebar halaman.
          className="group/windows relative min-h-0 flex-1 overflow-clip"
        >
          {area &&
            windows.map((item) => (
              <AppWindow
                key={item.id}
                win={item}
                area={area}
                areaRef={areaRef}
                zIndex={(order.indexOf(item.id) + 1) * 2}
                focused={focusedId === item.id}
                icon={icons.get(item.menuUrl)}
                onGesture={setGesture}
                onClose={() => requestClose(item.id)}
              />
            ))}
          {area && gesture?.snap && (
            <div
              aria-hidden="true"
              className="absolute border-2 border-primary/50 bg-primary/10"
              style={{
                left: snapRect(gesture.snap, area).x,
                top: snapRect(gesture.snap, area).y,
                width: snapRect(gesture.snap, area).w,
                height: snapRect(gesture.snap, area).h,
                // Tepat di bawah window yang sedang digeser (paling depan).
                zIndex: windows.length * 2 - 1,
              }}
            />
          )}
          <p
            role="status"
            style={{ zIndex: windows.length * 2 + 1 }}
            className={cn(
              // Warna terbalik dari halaman: tanda jelas bahwa mode window sedang aktif.
              "absolute bottom-4 left-1/2 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-foreground py-2 pr-4 pl-3.5 text-sm font-medium text-background shadow-lg",
              !hint && "hidden",
            )}
          >
            <AppWindowIcon aria-hidden="true" className="size-4 shrink-0" />
            {hint}
          </p>
        </div>
        {windows.length > 0 && (
          <WindowTaskbar
            windows={windows}
            focusedId={focusedId}
            icons={icons}
            onClose={requestClose}
          />
        )}
      </div>
      <AlertDialog
        open={closing !== null}
        onOpenChange={(open) => !open && setClosing(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Changes in this window have not been saved and will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (closing) closeWindow(closing);
                setClosing(null);
              }}
            >
              Close window
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
