import { describe, expect, it } from "vitest";

import {
  groupByMilestone,
  type MilestoneTask,
} from "@/features/task/utils/milestone-schedule";

const task = (overrides: Partial<MilestoneTask>): MilestoneTask => ({
  milestone: "Alpha",
  feature: "Login",
  startDate: "2026-12-01",
  dueDate: "2026-12-05",
  columnId: "to-do",
  ...overrides,
});

describe("groupByMilestone", () => {
  it("spans a milestone from its earliest start to its latest due date", () => {
    const { groups } = groupByMilestone(
      [
        task({ startDate: "2026-12-03", dueDate: "2026-12-10" }),
        task({ startDate: "2026-12-01", dueDate: "2026-12-04" }),
      ],
      "2026-12-02",
    );
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ start: "2026-12-01", end: "2026-12-10" });
  });

  it("counts finished tasks per feature and leaves cancelled tasks out", () => {
    const { groups } = groupByMilestone(
      [
        task({ feature: "Login", columnId: "done" }),
        task({ feature: "Login", columnId: "in-progress" }),
        task({ feature: "Login", columnId: "cancel" }),
        task({ feature: "Profile", columnId: "done" }),
      ],
      "2026-12-02",
    );
    expect(groups[0]).toMatchObject({ total: 3, done: 2 });
    expect(groups[0]?.features).toEqual([
      { name: "Login", total: 2, done: 1 },
      { name: "Profile", total: 1, done: 1 },
    ]);
  });

  it("flags a milestone past its end with open tasks as overdue", () => {
    const open = groupByMilestone([task({})], "2026-12-06").groups[0];
    const finished = groupByMilestone(
      [task({ columnId: "done" })],
      "2026-12-06",
    ).groups[0];
    expect(open?.overdue).toBe(true);
    expect(finished?.overdue).toBe(false);
  });

  it("counts undated tasks in progress but not in the span, and reports milestones without any date", () => {
    const { groups, undated } = groupByMilestone(
      [
        task({ startDate: "", dueDate: "", columnId: "done" }),
        task({}),
        task({ milestone: "Beta", startDate: "", dueDate: "" }),
      ],
      "2026-12-02",
    );
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({
      total: 2,
      done: 1,
      start: "2026-12-01",
      end: "2026-12-05",
    });
    expect(undated).toBe(1);
  });

  it("orders milestones by start date, then name", () => {
    const { groups } = groupByMilestone(
      [
        task({
          milestone: "B",
          startDate: "2026-12-05",
          dueDate: "2026-12-06",
        }),
        task({
          milestone: "C",
          startDate: "2026-12-01",
          dueDate: "2026-12-02",
        }),
        task({
          milestone: "A",
          startDate: "2026-12-05",
          dueDate: "2026-12-06",
        }),
      ],
      "2026-12-02",
    );
    expect(groups.map((group) => group.name)).toEqual(["C", "A", "B"]);
  });
});
