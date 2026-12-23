import { describe, expect, it } from "vitest";

import { cumulativeSales, liveHour, salesTotalsAt } from "@/features/dashboard/sales/utils/sales";

describe("sales monitor", () => {
  it("moves the hour with the live clock and stays on the loaded day", () => {
    const loaded = Date.parse("2026-12-24T03:59:50Z"); // 10:59:50 in Jakarta
    expect(liveHour(10, loaded, loaded + 5_000)).toBe(10);
    expect(liveHour(10, loaded, loaded + 10_000)).toBe(11);
    expect(liveHour(10, loaded, loaded + 20 * 3_600_000)).toBe(23);
  });

  it("compares the current hour as half on both days", () => {
    const totals = salesTotalsAt(10);
    const points = cumulativeSales(10, 0);
    expect(points[10]).toMatchObject({
      today: totals.revenue,
      yesterday: totals.yesterdayRevenue,
    });
    expect(points[11]?.today).toBeNull();
  });

  it("keeps yesterday's full total at the end of the day", () => {
    expect(cumulativeSales(10, 0)[23]?.yesterday).toBe(cumulativeSales(3, 0)[23]?.yesterday);
  });
});
