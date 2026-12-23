"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  BellIcon,
  CalendarIcon,
  CheckCheckIcon,
  ListChecksIcon,
  SettingsIcon,
  WalletIcon,
} from "lucide-react";

import { NavigationLink } from "@/components/layout/navigation-link";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import { notificationsAsOf } from "@/mocks/notification.mock";
import { useNotifications } from "../hooks/use-notifications";
import type { NotificationKind } from "../types/notification";
import { formatNotificationTime } from "../utils/notification-time";

const kindIcons: Record<NotificationKind, ReactNode> = {
  task: <ListChecksIcon />,
  calendar: <CalendarIcon />,
  finance: <WalletIcon />,
  system: <SettingsIcon />,
};

/** Tombol lonceng di header dan panel daftar notifikasi. */
export function NotificationCenter() {
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  // Fokus awal ke judul panel, bukan tombol pertama.
  const title = useRef<HTMLHeadingElement>(null);
  const visible = unreadOnly
    ? notifications.filter((item) => !item.read)
    : notifications;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            title="Notifications"
          />
        }
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[0.625rem] leading-none font-semibold text-white tabular-nums ring-2 ring-(--header-surface)"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        initialFocus={title}
        className="w-[min(24rem,calc(100vw-1rem))] gap-0 p-0"
      >
        <div className="flex items-center gap-1 border-b p-2 pl-4">
          <h2
            ref={title}
            tabIndex={-1}
            className="mr-auto text-sm font-semibold outline-none"
          >
            Notifications
          </h2>
          <Toggle
            size="sm"
            pressed={unreadOnly}
            onPressedChange={setUnreadOnly}
          >
            Unread
          </Toggle>
          <Button
            variant="ghost"
            size="sm"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            Mark all as read
          </Button>
        </div>
        {visible.length === 0 ? (
          <Empty className="p-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CheckCheckIcon />
              </EmptyMedia>
              <EmptyTitle>You&apos;re all caught up</EmptyTitle>
              <EmptyDescription>
                New notifications will show up here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="max-h-[min(28rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain p-1">
            {visible.map((item) => (
              <li key={item.id}>
                <NavigationLink
                  href={item.href}
                  menuTitle={item.module}
                  onClick={() => {
                    markRead(item.id);
                    setOpen(false);
                  }}
                  className="flex gap-3 rounded-md px-3 py-2.5 outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
                  >
                    {kindIcons[item.kind]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-sm",
                        !item.read && "font-medium",
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {item.description}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {item.module} ·{" "}
                      {formatNotificationTime(
                        item.createdAt,
                        notificationsAsOf,
                      )}
                    </span>
                  </span>
                  {!item.read && (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                      <span className="sr-only">Unread</span>
                    </span>
                  )}
                </NavigationLink>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
