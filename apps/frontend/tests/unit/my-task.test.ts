import { describe, expect, it } from "vitest";

import {
  filterMyTasks,
  isOverdue,
  noFilters,
  groupOf,
  groupOptions,
  sortMyTasks,
  toggleChecklistItem,
} from "@/features/my-task/utils/my-task";
import { myDashboardData } from "@/mocks/dashboard-my.mock";
import { myTasksData } from "@/mocks/my-task.mock";

const today = "2026-12-24T12:00:00Z";
const tasks = myTasksData(today);

describe("my tasks", () => {
  it("shows the same tasks and due dates as My Dashboard", () => {
    const pick = (rows: { id: string; dueDate: string }[]) =>
      rows.map(({ id, dueDate }) => [id, dueDate]);
    expect(pick(tasks)).toEqual(pick(myDashboardData(today).tasks));
  });

  it("filters by text, project, and status together", () => {
    const found = filterMyTasks(tasks, {
      ...noFilters,
      query: "orders",
      projectId: "prj-001",
      statuses: ["in-progress"],
    });
    expect(found.map(({ title }) => title)).toEqual([
      "Order list with filters",
    ]);
    expect(filterMyTasks(tasks, noFilters)).toHaveLength(tasks.length);
  });

  it("keeps groups together, nearest due date first, no date last", () => {
    const [first] = tasks;
    if (!first) throw new Error("no task");
    const make = (id: string, dueDate: string) => ({ ...first, id, dueDate });
    expect(
      sortMyTasks(
        [make("a", ""), make("b", "2026-02-01"), make("c", "2026-01-01")],
        "status",
      ).map(({ id }) => id),
    ).toEqual(["c", "b", "a"]);
    for (const { value } of groupOptions) {
      const keys = sortMyTasks(tasks, value).map(
        (task) => groupOf(task, value).key,
      );
      expect(keys.filter((key, index) => key !== keys[index - 1])).toHaveLength(
        new Set(keys).size,
      );
    }
  });

  it("keeps the same milestone name apart per project, and labels an empty one", () => {
    const [first] = tasks;
    if (!first) throw new Error("no task");
    const other = { ...first, projectId: "other" };
    expect(groupOf(first, "milestone").key).not.toBe(
      groupOf(other, "milestone").key,
    );
    expect(groupOf({ ...first, feature: "" }, "feature").label).toBe(
      "No feature",
    );
  });

  it("is overdue only after the due day and while open", () => {
    const [first] = tasks;
    if (!first) throw new Error("no task");
    const open = { ...first, status: "to-do" as const };
    expect(isOverdue({ ...open, dueDate: "2026-12-23" }, today)).toBe(true);
    expect(isOverdue({ ...open, dueDate: "2026-12-24" }, today)).toBe(false);
    expect(isOverdue({ ...open, dueDate: "" }, today)).toBe(false);
    expect(
      isOverdue({ ...open, status: "done", dueDate: "2026-12-01" }, today),
    ).toBe(false);
  });

  it("toggles one to-do item", () => {
    const task = tasks.find(({ checklists }) => checklists.length);
    const item = task?.checklists[0]?.items[0];
    if (!task || !item) throw new Error("no checklist");
    const next = toggleChecklistItem(task, item.id).checklists[0]?.items;
    expect(next?.[0]?.done).toBe(!item.done);
    expect(next?.slice(1)).toEqual(task.checklists[0]?.items.slice(1));
  });
});
