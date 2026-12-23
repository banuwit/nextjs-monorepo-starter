import {
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";

import type { DateRangeValue } from "./date-range-filter";

export type DateRangePresetKey =
  | "last7Days"
  | "last30Days"
  | "thisMonth"
  | "lastMonth"
  | "last3Months"
  | "last6Months"
  | "thisYear"
  | "lastYear";

const defaultLabels: Record<DateRangePresetKey, string> = {
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
  last3Months: "Last 3 months",
  last6Months: "Last 6 months",
  thisYear: "This year",
  lastYear: "Last year",
};

const day = (date: Date) => format(date, "yyyy-MM-dd");

/**
 * Common quick ranges for `DateRangeFilter`, relative to `now`. Pass `labels` to rename,
 * and `keys` to pick or reorder the presets.
 */
export function dateRangePresets(
  now: Date,
  {
    labels,
    keys = Object.keys(defaultLabels) as DateRangePresetKey[],
  }: {
    labels?: Partial<Record<DateRangePresetKey, string>>;
    keys?: DateRangePresetKey[];
  } = {},
): { label: string; value: DateRangeValue }[] {
  const ranges: Record<DateRangePresetKey, DateRangeValue> = {
    last7Days: { from: day(subDays(now, 6)), to: day(now) },
    last30Days: { from: day(subDays(now, 29)), to: day(now) },
    thisMonth: { from: day(startOfMonth(now)), to: day(endOfMonth(now)) },
    lastMonth: {
      from: day(startOfMonth(subMonths(now, 1))),
      to: day(endOfMonth(subMonths(now, 1))),
    },
    last3Months: { from: day(startOfMonth(subMonths(now, 2))), to: day(now) },
    last6Months: { from: day(startOfMonth(subMonths(now, 5))), to: day(now) },
    thisYear: { from: day(startOfYear(now)), to: day(endOfYear(now)) },
    lastYear: {
      from: day(startOfYear(subYears(now, 1))),
      to: day(endOfYear(subYears(now, 1))),
    },
  };
  return keys.map((key) => ({
    label: labels?.[key] ?? defaultLabels[key],
    value: ranges[key],
  }));
}
