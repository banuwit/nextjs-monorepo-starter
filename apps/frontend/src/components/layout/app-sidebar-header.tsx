"use client";

import { MoonIcon, SunIcon } from "lucide-react";

import { MenuSearch } from "@/components/layout/menu-search";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { PreferencesMenu } from "@/components/layout/preferences";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { WindowModeToggle } from "@/components/window/window-mode-toggle";
import { usePreferences } from "@/providers/preferences-provider";

export function AppHeaderActions({
  user,
  showSearch = false,
}: {
  user: NavUserData;
  showSearch?: boolean;
}) {
  const { setPreference } = usePreferences();

  return (
    <div className="ml-auto flex items-center gap-1 sm:gap-2">
      {showSearch && <MenuSearch />}
      <WindowModeToggle />
      <PreferencesMenu />
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle dark mode"
        title="Toggle dark mode"
        onClick={() =>
          setPreference(
            "themeMode",
            document.documentElement.classList.contains("dark")
              ? "light"
              : "dark",
          )
        }
      >
        <MoonIcon className="dark:hidden" />
        <SunIcon className="hidden dark:block" />
      </Button>
      <NavUser user={user} />
    </div>
  );
}

export function AppSidebarHeader({ user }: { user: NavUserData }) {
  const { values } = usePreferences();
  if (values.sidebarStyle === "header") return null;

  return (
    <div
      data-slot="app-sidebar-header-shell"
      className="sticky top-0 z-20 shrink-0"
    >
      <header
        data-slot="app-header"
        className="border-b flex h-12 shrink-0 items-center gap-2 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        <SidebarTrigger className="-ml-1 max-md:hidden" />
        {/* Mobile: sidebar diganti MobileNavigationMenu, jadi header memuat logo dan tim. */}
        <div className="flex min-w-0 flex-1 md:hidden">
          <TeamSwitcher placement="header" />
        </div>
        <MenuSearch />
        <AppHeaderActions user={user} />
      </header>
    </div>
  );
}
