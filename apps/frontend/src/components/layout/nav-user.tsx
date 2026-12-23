"use client";

import Link from "next/link";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { ChevronsUpDownIcon, KeyRound, LogOutIcon, User } from "lucide-react";

export type NavUserData = {
  name: string;
  email: string;
};

export function NavUser({
  user,
  placement = "header",
}: {
  user: NavUserData;
  placement?: "header" | "rail" | "sidebar";
}) {
  const inRail = placement === "rail";
  const inSidebar = placement === "sidebar";
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          inSidebar ? (
            <SidebarMenuButton
              size="lg"
              className="group-data-[collapsible=icon]:justify-center data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              aria-label={`Account menu for ${user.name}`}
            />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className={
                inRail
                  ? "size-9 p-0 hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent"
                  : "h-9 gap-2 px-1.5"
              }
              aria-label={`Account menu for ${user.name}`}
            />
          )
        }
      >
        <Avatar size={inSidebar ? "default" : "sm"}>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        {inSidebar && (
          <>
            <span className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs">{user.email}</span>
            </span>
            <ChevronsUpDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
          </>
        )}
        {placement === "header" && (
          <span className="hidden max-w-28 truncate lg:block">{user.name}</span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-fit"
        side={placement === "header" ? "bottom" : "right"}
        align="end"
        sideOffset={4}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <User />
            My Profile
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/change-password" />}>
            <KeyRound />
            Change Password
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="hover:bg-destructive/10 dark:hover:bg-destructive/20"
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (!inSidebar) return menu;
  return (
    <SidebarMenu>
      <SidebarMenuItem>{menu}</SidebarMenuItem>
    </SidebarMenu>
  );
}
