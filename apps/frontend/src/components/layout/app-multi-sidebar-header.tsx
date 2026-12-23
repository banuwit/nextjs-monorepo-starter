"use client";

import type { ReactNode } from "react";
import { MoonIcon, SunIcon } from "lucide-react";

import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { PreferencesMenu } from "@/components/layout/preferences";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { NavigationBreadcrumb } from "@/components/navigation-breadcrumb";
import { Button } from "@/components/ui/button";
import { WindowModeToggle } from "@/components/window/window-mode-toggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePreferences } from "@/providers/preferences-provider";

/**
 * Header gaya Multi: membentang di atas layer 2 dan konten. Gaya lain
 * merender `children` (AppSidebarHeader) apa adanya.
 */
export function AppMultiSidebarHeader({
  user,
  notifications,
  children,
}: {
  user: NavUserData;
  notifications: ReactNode;
  children: ReactNode;
}) {
  const { values, setPreference } = usePreferences();
  const isMobile = useIsMobile();
  if (values.sidebarStyle !== "multi") return <>{children}</>;

  return (
    <div
      data-slot="app-multi-sidebar-header-shell"
      className="sticky top-0 z-20 shrink-0"
    >
      <header
        data-slot="app-header"
        className="flex h-12 shrink-0 items-center gap-2 border-b px-2"
      >
        {/* Tanpa trigger: layer 2 selalu tampil; mobile memakai MobileNavigationMenu. */}
        {/* Logo sudah tampil di rail. */}
        {/* Selebar layer 2, supaya breadcrumb sejajar dengan konten. */}
        <div className="flex min-w-0 md:w-(--sidebar-width) md:shrink-0">
          <TeamSwitcher placement="header" showLogo={false} />
        </div>
        <NavigationBreadcrumb className="min-w-0 max-md:hidden" />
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
          {/* Desktop memakai avatar di rail. */}
          {isMobile && <NavUser user={user} />}
        </div>
      </header>
    </div>
  );
}
