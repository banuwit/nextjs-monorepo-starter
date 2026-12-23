"use client";

import { useEffect, type ReactNode } from "react";

import { useAppNavigation } from "@/components/layout/app-navigation";
import { useMultiSidebarSection } from "@/components/layout/app-multi-sidebar";
import { SidebarMenuSearch } from "@/components/layout/sidebar-menu-search";
import { useSidebar } from "@/components/ui/sidebar";
import { usePreferences } from "@/providers/preferences-provider";

/**
 * Layer 2 gaya Multi: menu level 1 + sub menu dari group aktif, di bawah header
 * dan di samping konten. Gaya lain memakai susunan elemen yang sama (`contents`, tanpa
 * kotak), supaya ganti gaya tidak memuat ulang halaman, isian form, dan floating window.
 */
export function AppMultiSidebarPanel({ children }: { children: ReactNode }) {
  const { values } = usePreferences();
  const { open, setOpen } = useSidebar();
  const navigation = useAppNavigation();
  const section = useMultiSidebarSection();
  const isMulti = values.sidebarStyle === "multi";

  // Layer 2 tidak bisa di-collapse. NavMain membaca state sidebar, jadi state
  // collapsed dari gaya lain dikembalikan ke expanded.
  useEffect(() => {
    if (isMulti && !open) setOpen(true);
  }, [isMulti, open, setOpen]);

  return (
    <div data-slot="app-multi-sidebar-layout" className={isMulti ? "flex min-w-0 flex-1" : "contents"}>
      {isMulti && (
        <aside
          data-slot="app-multi-sidebar-panel"
          aria-label={section?.title}
          className="sticky top-12 hidden h-[calc(100svh-4rem)] w-(--sidebar-width) shrink-0 flex-col border-r md:flex"
        >
          <SidebarMenuSearch
            navigation={navigation}
            sections={section ? [section] : []}
          />
        </aside>
      )}
      <div className={isMulti ? "flex min-w-0 flex-1 flex-col" : "contents"}>
        {children}
      </div>
    </div>
  );
}
