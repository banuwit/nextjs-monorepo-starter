import { describe, expect, it } from "vitest";

import { dateRangePresets } from "@/components/filter/date-range-presets";
import {
  filterNewPageExamples,
  type NewPageFilters,
} from "@/features/crud/new-page/utils/new-page-filters";
import { initialCrudExamples } from "@/mocks/crud-examples.mock";

describe("dateRangePresets", () => {
  it("handles month ends, leap years, and year changes", () => {
    const values = Object.fromEntries(
      dateRangePresets(new Date(2024, 2, 31)).map((item) => [
        item.label,
        item.value,
      ]),
    );
    expect(values["Last 7 days"]).toEqual({ from: "2024-03-25", to: "2024-03-31" });
    expect(values["Last month"]).toEqual({ from: "2024-02-01", to: "2024-02-29" });
    expect(values["Last 6 months"]).toEqual({ from: "2023-10-01", to: "2024-03-31" });
    expect(values["Last year"]).toEqual({ from: "2023-01-01", to: "2023-12-31" });
  });

  it("picks, orders, and renames presets", () => {
    const presets = dateRangePresets(new Date(2024, 0, 1), {
      keys: ["thisYear", "last7Days"],
      labels: { thisYear: "Tahun ini" },
    });
    expect(presets.map((item) => item.label)).toEqual(["Tahun ini", "Last 7 days"]);
  });
});

describe("filterNewPageExamples", () => {
  const [seed] = initialCrudExamples;
  if (!seed) throw new Error("Fixture kosong.");
  // Tanpa "Z": waktu lokal, sama seperti perbandingan filter.
  const rows = [
    { ...seed, id: "a", isActive: true, updatedAt: "2024-03-01T00:00:00" },
    { ...seed, id: "b", isActive: false, updatedAt: "2024-03-31T23:59:59" },
    { ...seed, id: "c", isActive: false, updatedAt: "2024-04-01T00:00:00" },
  ];
  const ids = (filters: Partial<NewPageFilters>) =>
    filterNewPageExamples(rows, { type: null, status: null, updated: null, ...filters }).map(
      (row) => row.id,
    );

  it("includes both ends of the range and combines filters", () => {
    const updated = { from: "2024-03-01", to: "2024-03-31" };
    expect(ids({})).toEqual(["a", "b", "c"]);
    expect(ids({ updated })).toEqual(["a", "b"]);
    expect(ids({ updated, status: "inactive" })).toEqual(["b"]);
  });
});
