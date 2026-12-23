import { parseISO } from "date-fns";
import { describe, expect, it } from "vitest";

import {
  countEventsInRange,
  exclusiveEnd,
  isSchedulable,
  openingDate,
  type ScheduleEvent,
} from "@/components/calendar/schedule-events";

const event = (
  id: string,
  start: string,
  end: string,
): ScheduleEvent<null> => ({
  id,
  title: id,
  start,
  end,
  color: "red",
  data: null,
});

describe("schedule events", () => {
  it("needs both dates in order", () => {
    expect(isSchedulable("2026-12-01", "2026-12-05")).toBe(true);
    expect(isSchedulable("2026-12-05", "2026-12-05")).toBe(true);
    expect(isSchedulable("2026-12-06", "2026-12-05")).toBe(false);
    expect(isSchedulable(null, "2026-12-05")).toBe(false);
    expect(isSchedulable("2026-12-01", null)).toBe(false);
  });

  it("turns the inclusive last day into an exclusive end", () => {
    expect(exclusiveEnd("2026-12-31")).toBe("2027-01-01");
  });

  it("counts events that overlap the range", () => {
    const events = [
      event("before", "2026-11-01", "2026-11-30"),
      event("into", "2026-11-25", "2026-12-01"),
      event("inside", "2026-12-10", "2026-12-12"),
      event("over", "2026-11-01", "2027-02-01"),
      event("after", "2027-01-01", "2027-01-05"),
    ];
    const count = countEventsInRange(
      events,
      new Date(2026, 11, 1),
      new Date(2027, 0, 1),
    );
    expect(count).toBe(3);
  });
});

describe("openingDate", () => {
  const spans = [
    { start: "2026-09-01", end: "2026-09-10" },
    { start: "2026-10-01", end: "2026-10-30" },
  ];
  it.each([
    ["2026-08-01", "2026-09-01"],
    ["2026-09-20", "2026-09-20"],
    ["2026-12-24", "2026-10-30"],
  ])("on %s opens on %s", (today, expected) => {
    expect(openingDate(spans, parseISO(today))).toEqual(parseISO(expected));
  });

  it("opens on today without events", () => {
    const today = parseISO("2026-12-24");
    expect(openingDate([], today)).toBe(today);
  });
});
