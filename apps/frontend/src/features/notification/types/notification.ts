export type NotificationKind = "task" | "calendar" | "finance" | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  /** Source page name, shown next to the time and used as the window title. */
  module: string;
  href: string;
  /** ISO datetime with offset. */
  createdAt: string;
  read: boolean;
};
