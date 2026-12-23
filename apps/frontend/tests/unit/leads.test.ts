import { afterEach, describe, expect, it, vi } from "vitest";

import {
  daysInStage,
  formatDate,
  formatDateTime,
  todayDate,
} from "@/features/leads/utils/leads";
import type { Lead } from "@/features/leads/types/leads";

afterEach(() => vi.useRealTimers());

describe("lead dates in Jakarta", () => {
  it("counts the day from midnight in Jakarta, not in UTC", () => {
    vi.useFakeTimers();
    vi.setSystemTime("2026-12-23T18:00:00Z"); // 24 December, 01:00 WIB
    expect(todayDate()).toBe("2026-12-24");
    const lead = { history: [{ at: "2026-12-22T18:00:00Z" }] } as Lead;
    expect(daysInStage(lead, todayDate())).toBe(1);
  });

  it("shows WIB times and keeps date-only values on their day", () => {
    expect(formatDateTime("2026-12-23T18:00:00Z")).toContain("24 Des 2026");
    expect(formatDate("2026-12-24")).toBe("24 Des 2026");
  });
});
