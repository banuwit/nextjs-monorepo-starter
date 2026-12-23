"use client";

import type { ReactNode } from "react";

import { AppHeaderMenubar } from "@/components/layout/app-header-menubar";
import { AppHeaderActions } from "@/components/layout/app-sidebar-header";
import { MenuSearch } from "@/components/layout/menu-search";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";
import { usePreferences } from "@/providers/preferences-provider";

export function AppHeader({
  user,
  notifications,
}: {
  user: NavUserData;
  notifications: ReactNode;
}) {
  const { values } = usePreferences();
  if (values.sidebarStyle !== "header") return null;

  return (
    <div
      data-slot="app-header-layout-shell"
      className="sticky top-0 z-20 shrink-0"
    >
      <div data-slot="app-header">
        <header className="flex h-12 items-center gap-2 border-b px-2">
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <TeamSwitcher placement="header" />
          </div>
          <NavigationBreadcrumb className="min-w-0 max-md:hidden" />
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <MenuSearch />
            <AppHeaderActions notifications={notifications}>
              <NavUser user={user} />
            </AppHeaderActions>
          </div>
        </header>
        <AppHeaderMenubar />
      </div>
    </div>
  );
}
