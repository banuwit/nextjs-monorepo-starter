import { addDays, format, parseISO } from "date-fns";

import type { BadgeTone } from "@/components/status-badge";

/**
 * One item on a `ScheduleCalendar`: an all-day span from `start` to `end`, both `yyyy-MM-dd` and
 * inclusive (the way tasks and projects store their dates). `data` is the feature's own record.
 */
export type ScheduleEvent<T> = {
  id: string;
  title: string;
  start: string;
  end: string;
  /** CSS color of the event (dot, tint, border). */
  color: string;
  data: T;
};

/** Event color per badge tone, so an event matches the status badge of its record. */
const toneColors: Record<BadgeTone, string> = {
  emerald: "var(--color-emerald-500)",
  blue: "var(--color-blue-500)",
  amber: "var(--color-amber-500)",
  orange: "var(--color-orange-500)",
  violet: "var(--color-violet-500)",
  rose: "var(--color-rose-500)",
  slate: "var(--color-slate-400)",
};

export const eventColorForTone = (tone: BadgeTone) => toneColors[tone];

/** `true` when both dates are set and the span does not end before it starts. */
export function isSchedulable(
  start: string | null | undefined,
  end: string | null | undefined,
): boolean {
  return Boolean(start && end && start.slice(0, 10) <= end.slice(0, 10));
}

/** FullCalendar's all-day `end` is exclusive: the day after the inclusive last day. */
export const exclusiveEnd = (end: string) =>
  format(addDays(parseISO(end.slice(0, 10)), 1), "yyyy-MM-dd");

/** Events whose span overlaps the visible range `[rangeStart, rangeEnd)`. */
export function countEventsInRange<T>(
  events: readonly ScheduleEvent<T>[],
  rangeStart: Date,
  rangeEnd: Date,
) {
  return events.filter(
    (event) =>
      parseISO(event.start) < rangeEnd &&
      parseISO(exclusiveEnd(event.end)) > rangeStart,
  ).length;
}

/** Date a schedule opens on: today, or the nearest end of the schedule when today is outside it. */
export function openingDate(
  spans: readonly { start: Date | string; end: Date | string }[],
  today = new Date(),
): Date {
  if (!spans.length) return today;
  const time = (date: Date | string) =>
    (typeof date === "string" ? parseISO(date) : date).getTime();
  const first = Math.min(...spans.map((span) => time(span.start)));
  const last = Math.max(...spans.map((span) => time(span.end)));
  return new Date(Math.min(Math.max(today.getTime(), first), last));
}
