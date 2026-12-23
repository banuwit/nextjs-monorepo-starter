import { describe, expect, it } from "vitest";
import { replaceParams } from "@/utils/url-params";
import type { Task } from "@/features/task/types/task";
import {
  activeFilterCount,
  matchesTaskFilters,
  NO_TASK_FILTERS,
  overlapsPeriod,
  readTaskFilters,
  taskFilterParams,
  UNASSIGNED_PERSON,
  type TaskFilters,
} from "@/features/task/utils/task-filters";

function task(extra: Partial<Task> = {}): Task {
  return {
    id: "t1",
    order: 1,
    projectId: "p1",
    scope: "in-scope",
    feature: "Login",
    milestone: "Sprint 1",
    title: "Build form",
    personInCharge: "Sari",
    startDate: "2026-11-10",
    dueDate: "2026-11-20",
    note: "",
    checklists: [],
    tags: ["urgent"],
    ...extra,
  };
}
const filters = (extra: Partial<TaskFilters> = {}): TaskFilters => ({
  ...NO_TASK_FILTERS,
  project: "p1",
  ...extra,
});
const match = (
  t: Task,
  f: Partial<TaskFilters> = {},
  column = "to-do" as const,
) => matchesTaskFilters(t, column, filters(f), "Portal");

describe("task filters", () => {
  it("limits to the project without filters", () => {
    expect(match(task())).toBe(true);
    expect(match(task({ projectId: "p2" }))).toBe(false);
  });

  it("matches any pick inside a filter and all filters together", () => {
    expect(match(task(), { milestones: ["Sprint 2", "Sprint 1"] })).toBe(true);
    expect(match(task(), { milestones: ["Sprint 2"] })).toBe(false);
    expect(match(task(), { people: ["Sari"], scopes: ["issue"] })).toBe(false);
    expect(
      match(task(), {
        people: ["Sari"],
        scopes: ["in-scope"],
        features: ["Login"],
      }),
    ).toBe(true);
  });

  it("reads the status from the column and matches any tag", () => {
    expect(match(task(), { statuses: ["done"] })).toBe(false);
    expect(match(task(), { statuses: ["done", "to-do"] })).toBe(true);
    expect(match(task({ tags: ["a", "b"] }), { tags: ["b", "z"] })).toBe(true);
    expect(match(task({ tags: [] }), { tags: ["b"] })).toBe(false);
  });

  it("matches tasks whose dates touch the period, ends included", () => {
    const range = (from: string, to: string) => ({ period: { from, to } });
    expect(match(task(), range("2026-11-20", "2026-11-30"))).toBe(true);
    expect(match(task(), range("2026-11-01", "2026-11-10"))).toBe(true);
    expect(match(task(), range("2026-11-21", "2026-11-30"))).toBe(false);
    expect(match(task(), range("2026-11-12", "2026-11-13"))).toBe(true);
    expect(
      overlapsPeriod(
        { startDate: "", dueDate: "" },
        { from: "2026-01-01", to: "2026-12-31" },
      ),
    ).toBe(false);
  });

  it("searches without case, tags and milestones included", () => {
    expect(match(task(), { query: "URGENT" })).toBe(true);
    expect(match(task(), { query: "sprint" })).toBe(true);
    expect(match(task(), { query: "nothing" })).toBe(false);
  });

  it("counts filters in use, not their picks", () => {
    expect(activeFilterCount(filters())).toBe(0);
    expect(
      activeFilterCount(
        filters({
          people: ["a", "b"],
          statuses: ["done"],
          period: { from: "2026-01-01", to: "2026-01-02" },
        }),
      ),
    ).toBe(3);
  });
});

describe("task without a person in charge", () => {
  it("is found by the Unassigned choice and not by a name", () => {
    const unassigned = task({ personInCharge: "" });
    expect(match(unassigned, { people: [UNASSIGNED_PERSON] })).toBe(true);
    expect(match(unassigned, { people: ["Sari"] })).toBe(false);
    expect(match(task(), { people: [UNASSIGNED_PERSON] })).toBe(false);
  });
});

describe("task filters in the address", () => {
  const options = {
    milestones: [{ value: "Sprint 1, part A" }, { value: "Sprint 2" }],
    scopes: [{ value: "issue" }],
    features: [{ value: "Login" }],
    people: [{ value: UNASSIGNED_PERSON }],
    statuses: [{ value: "in-progress" }, { value: "done" }],
    tags: [{ value: "UI & UX" }],
  };
  const read = (search: string) =>
    readTaskFilters(new URLSearchParams(search), options);
  const write = (filters: ReturnType<typeof read>) =>
    replaceParams("?task=t1", taskFilterParams(filters));

  it("round-trips every filter and keeps the open task", () => {
    const filters = {
      query: "form",
      milestones: ["Sprint 1, part A", "Sprint 2"],
      scopes: ["issue"],
      features: ["Login"],
      people: [UNASSIGNED_PERSON],
      statuses: ["in-progress", "done"],
      tags: ["UI & UX"],
      period: { from: "2026-12-01", to: "2026-12-31" },
    };
    expect(read(write(filters))).toEqual(filters);
    expect(new URLSearchParams(write(filters)).get("task")).toBe("t1");
  });

  it("tells the default status from a cleared one", () => {
    expect(read("").statuses).toEqual(["in-progress"]);
    expect(write(read(""))).toBe("?task=t1");
    const cleared = { ...read(""), statuses: [] };
    expect(read(write(cleared))).toEqual(cleared);
  });

  it("ignores values the project does not have", () => {
    expect(
      read("milestone=Old&tag=x&scope=&periodFrom=2026-12-31&periodTo=2026-1"),
    ).toEqual(read(""));
  });
});
