"use client";

import * as React from "react";

import { useAppNavigation } from "@/components/layout/app-navigation";
import { usePreferences } from "@/providers/preferences-provider";
import { NavMain } from "@/components/layout/nav-main";
import { NavUser, type NavUserData } from "@/components/layout/nav-user";
import { SidebarMenuSearch } from "@/components/layout/sidebar-menu-search";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: NavUserData }) {
  const navigation = useAppNavigation();
  const { values } = usePreferences();
  const { isMobile } = useSidebar();

  return (
    <Sidebar
      variant={
        values.sidebarStyle === "header" || values.sidebarStyle === "multi"
          ? "sidebar"
          : values.sidebarStyle
      }
      collapsible="icon"
      {...props}
    >
      <SidebarHeader className="pb-0">
        <TeamSwitcher />
      </SidebarHeader>
      {/* Gaya Header dan mobile menyembunyikan sidebar; pencariannya ada di header. */}
      {values.sidebarStyle === "header" || isMobile ? (
        <SidebarContent>
          <NavMain items={navigation} />
        </SidebarContent>
      ) : (
        <SidebarMenuSearch navigation={navigation} />
      )}
      <SidebarFooter>
        <NavUser user={user} placement="sidebar" />
      </SidebarFooter>
    </Sidebar>
  );
}
