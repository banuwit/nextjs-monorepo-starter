"use client";

import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";

import { MenuSearchDialog } from "@/components/layout/menu-search-dialog";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

export function MenuSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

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
          <span className="text-xs">⌘</span>J
        </Kbd>
      </Button>
      <MenuSearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
