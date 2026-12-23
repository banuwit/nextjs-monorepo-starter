"use client";

import type { ReactNode } from "react";
import { MoonIcon, SunIcon } from "lucide-react";

import { MenuSearch } from "@/components/layout/menu-search";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { PreferencesMenu } from "@/components/layout/preferences";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { WindowModeToggle } from "@/components/window/window-mode-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePreferences } from "@/providers/preferences-provider";

export function AppHeaderActions({
  notifications,
  children,
}: {
  /** Slot tombol notifikasi, diisi layout agar komponen shell tidak mengimpor fitur. */
  notifications: ReactNode;
  children?: ReactNode;
}) {
  const { setPreference } = usePreferences();

  return (
    <div className="ml-auto flex items-center gap-1 sm:gap-2">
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
      {notifications}
      {children}
    </div>
  );
}

export function AppSidebarHeader({
  user,
  notifications,
}: {
  user: NavUserData;
  notifications: ReactNode;
}) {
  const { values } = usePreferences();
  const isMobile = useIsMobile();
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
        <Separator orientation="vertical" className="my-4 max-md:hidden" />
        <NavigationBreadcrumb className="min-w-0 max-md:hidden" />
        {/* Mobile: sidebar diganti MobileNavigationMenu, jadi header memuat logo dan tim. */}
        <div className="flex min-w-0 flex-1 md:hidden">
          <TeamSwitcher placement="header" />
        </div>
        {/* Desktop: pencarian dan menu akun ada di sidebar. Mobile: ini hanya pintasan ⌘K. */}
        {isMobile && <MenuSearch />}
        <AppHeaderActions notifications={notifications}>
          <div className="md:hidden">
            <NavUser user={user} />
          </div>
        </AppHeaderActions>
      </header>
    </div>
  );
}
