import { describe, expect, it } from "vitest";

import type { MyTask } from "@/features/dashboard/my/types/dashboard";
import {
  relativeDue,
  summarizeMyTasks,
} from "@/features/dashboard/my/utils/my-dashboard";
import { myDashboardData } from "@/mocks/dashboard-my.mock";

const today = "2026-12-24T12:00:00Z";
const task = (
  id: string,
  dueDate: string,
  status: MyTask["status"] = "to-do",
) => ({ id, title: id, projectId: "p", projectName: "P", status, dueDate });

describe("summarizeMyTasks", () => {
  it("splits open tasks at today and at the seventh day", () => {
    const result = summarizeMyTasks(
      [
        task("none", ""),
        task("later", "2027-01-01"),
        task("edge", "2026-12-31"),
        task("today", "2026-12-24"),
        task("late", "2026-12-23"),
        task("done", "2026-12-01", "done"),
        task("cancelled", "2026-12-01", "cancel"),
      ],
      today,
    );
    const ids = (rows: MyTask[]) => rows.map((row) => row.id);
    expect(ids(result.overdue)).toEqual(["late"]);
    expect(ids(result.soon)).toEqual(["today", "edge"]);
    expect(ids(result.open)).toEqual([
      "late",
      "today",
      "edge",
      "later",
      "none",
    ]);
    expect([result.done, result.total]).toEqual([1, 6]);
  });

  it("always has late and upcoming sample tasks, whatever the date", () => {
    for (const day of [today, "2028-02-29T12:00:00Z"]) {
      const { overdue, soon } = summarizeMyTasks(
        myDashboardData(day).tasks,
        day,
      );
      expect(overdue.length).toBeGreaterThan(0);
      expect(soon.length).toBeGreaterThan(0);
    }
  });
});

describe("relativeDue", () => {
  it("reads naturally on both sides of today", () => {
    expect([-2, -1, 0, 1, 3].map(relativeDue)).toEqual([
      "2 days late",
      "1 day late",
      "today",
      "tomorrow",
      "in 3 days",
    ]);
  });
});
