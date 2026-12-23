"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

import type { NavigationSection } from "@/components/layout/app-navigation";
import { useMenuSearchOpen } from "@/components/layout/menu-search";
import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import {
  filterNavigation,
  firstPage,
} from "@/components/layout/menu-search-tree";
import { NavMain } from "@/components/layout/nav-main";
import { Kbd } from "@/components/ui/kbd";
import {
  SidebarContent,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { openWindow, useWindowModeActive } from "@/components/window/window-store";
import { useGuardedNavigate } from "@/providers/unsaved-changes-provider";

/**
 * Menu sidebar dengan input pencarian yang memfilternya langsung; Enter membuka hasil
 * pertama, Escape mengosongkan. ⌘K, atau ikon saat sidebar diciutkan: dialog pencarian.
 */
export function SidebarMenuSearch({
  navigation,
  sections = navigation,
}: {
  /** Seluruh menu yang dicari. */
  navigation: NavigationSection[];
  /** Menu yang tampil saat tidak mencari; bawaan: seluruh menu. */
  sections?: NavigationSection[];
}) {
  const collapsed = useSidebar().state === "collapsed";
  const [open, setOpen] = useMenuSearchOpen();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const navigate = useGuardedNavigate();
  const windowMode = useWindowModeActive();

  const filtering = query.trim() !== "" && !collapsed;
  const items = filtering ? filterNavigation(navigation, query) : sections;

  function openFirst() {
    const page = firstPage(items.flatMap((section) => section.items));
    if (!filtering || !page) return;
    // Mode floating window: buka di window, sama seperti klik menu.
    if (windowMode) openWindow({ url: page.url, title: page.title });
    else navigate(page.url);
    setQuery("");
  }

  return (
    <>
      <SidebarHeader>
        {collapsed ? (
          <button
            type="button"
            aria-label="Search menu"
            title="Search menu (⌘K)"
            className="flex size-8 items-center justify-center self-center rounded-md bg-sidebar-foreground/10 text-sidebar-foreground/80 ring-1 ring-sidebar-foreground/15 outline-none transition-colors hover:bg-sidebar-foreground/20 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-4"
            onClick={() => setOpen(true)}
          >
            <SearchIcon />
          </button>
        ) : (
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-sidebar-foreground/70"
            />
            <input
              ref={input}
              type="text"
              role="searchbox"
              aria-label="Search menu"
              placeholder="Search menu..."
              value={query}
              autoComplete="off"
              className="h-8 w-full rounded-md bg-sidebar-foreground/10 pr-14 pl-8 text-sm text-sidebar-foreground ring-1 ring-sidebar-foreground/15 outline-none transition-colors placeholder:text-sidebar-foreground/70 hover:bg-sidebar-foreground/15 focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  setQuery("");
                } else if (
                  event.key === "Enter" &&
                  !event.nativeEvent.isComposing
                ) {
                  openFirst();
                }
              }}
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-sidebar-foreground/80 outline-none hover:bg-sidebar-foreground/15 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-3.5"
                onClick={() => {
                  // Tombol ini hilang setelah dikosongkan; fokus kembali ke input.
                  input.current?.focus();
                  setQuery("");
                }}
              >
                <XIcon />
              </button>
            ) : (
              <Kbd className="absolute top-1/2 right-2 -translate-y-1/2 border border-sidebar-foreground/20 bg-transparent px-1.5 text-[10px] text-sidebar-foreground/70">
                <span className="text-xs">⌘</span>K
              </Kbd>
            )}
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="group-data-[collapsible=icon]:overflow-y-auto">
        {filtering && items.length === 0 ? (
          <p
            role="status"
            className="px-4 py-6 text-center text-sm text-sidebar-foreground/80"
          >
            No menus found.
          </p>
        ) : (
          <NavMain items={items} expandAll={filtering} />
        )}
      </SidebarContent>
      <MenuSearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
