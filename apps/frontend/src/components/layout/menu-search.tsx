"use client";

import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";

import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

/**
 * State dialog pencarian beserta pintasan ⌘K. Pasang satu saja pada satu waktu: dua
 * yang terpasang membuat ⌘K membuka dialog ganda.
 */
export function useMenuSearchOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Editor yang memakai ⌘K sendiri (mis. tautan di Whiteboard) sudah menanganinya.
      if (event.defaultPrevented) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return [open, setOpen] as const;
}

/** Tombol pencarian menu di header (gaya Header; di gaya lain: SidebarMenuSearch). */
export function MenuSearch() {
  const [open, setOpen] = useMenuSearchOpen();

  return (
    <>
      <Button
        type="button"
        variant="link"
        aria-label="Search menu"
        // Mobile: tab Search di MobileNavigationMenu.
        className="px-0! font-normal text-muted-foreground hover:no-underline max-md:hidden"
        onClick={() => setOpen(true)}
      >
        <SearchIcon data-icon="inline-start" />
        Search menu...
        <Kbd className="border px-1.5 text-[10px]">
          <span className="text-xs">⌘</span>K
        </Kbd>
      </Button>
      <MenuSearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
