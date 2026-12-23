const relative = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
  style: "short",
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

/** "5 min. ago", "3 hr. ago", "yesterday", then a date once it is a week old. */
export function formatNotificationTime(createdAt: string, now: string) {
  const minutes = Math.round(
    (Date.parse(createdAt) - Date.parse(now)) / 60_000,
  );
  if (minutes > -1) return "just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (days > -7) return relative.format(days, "day");
  return dateFormat.format(new Date(createdAt));
}
