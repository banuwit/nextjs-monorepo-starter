import { describe, expect, it } from "vitest";

import {
  EMPTY_FILTER_VALUE,
  matchesProjectFilter,
  projectFilterOptions,
} from "@/features/task/utils/project-list-filters";

describe("projectFilterOptions", () => {
  it("adds the empty option last, only when some value is empty", () => {
    expect(
      projectFilterOptions(
        ["WIT Jakarta", "", "WIT Bandung", "WIT Jakarta"],
        "No branch",
      ),
    ).toEqual([
      { label: "WIT Bandung", value: "WIT Bandung" },
      { label: "WIT Jakarta", value: "WIT Jakarta" },
      { label: "No branch", value: EMPTY_FILTER_VALUE },
    ]);
    expect(projectFilterOptions(["WIT Bandung"], "No branch")).toEqual([
      { label: "WIT Bandung", value: "WIT Bandung" },
    ]);
  });
});

describe("matchesProjectFilter", () => {
  it("handles no pick, a value, and the empty option", () => {
    expect(matchesProjectFilter("", null)).toBe(true);
    expect(matchesProjectFilter("WIT Bandung", "WIT Bandung")).toBe(true);
    expect(matchesProjectFilter("WIT Jakarta", "WIT Bandung")).toBe(false);
    expect(matchesProjectFilter("", EMPTY_FILTER_VALUE)).toBe(true);
    expect(matchesProjectFilter("WIT Bandung", EMPTY_FILTER_VALUE)).toBe(false);
  });
});
