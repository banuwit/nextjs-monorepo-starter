import { describe, expect, it } from "vitest";
import {
  checklistProgress,
  setTaskChecklists,
} from "@/features/task/utils/task-board-operations";
import { initialBoard } from "@/mocks/task.mock";

const item = (id: string, done: boolean) => ({ id, text: id, done });

describe("task checklists", () => {
  it("counts items over all groups", () => {
    expect(checklistProgress([])).toBeNull();
    expect(checklistProgress([{ id: "g", title: "G", items: [] }])).toBeNull();
    expect(
      checklistProgress([
        { id: "g", title: "G", items: [item("1", true)] },
        { id: "h", title: "H", items: [item("2", false), item("3", false)] },
      ]),
    ).toBe(33);
  });

  it("updates one task and keeps its progress when no items are left", () => {
    const task = initialBoard.ideas[0]!;
    const next = setTaskChecklists(initialBoard, task.id, [
      { id: "g", title: "G", items: [item("1", true), item("2", false)] },
    ]);
    expect(next.ideas[0]!.progress).toBe(50);
    expect(next.ideas[1]).toBe(initialBoard.ideas[1]);
    const emptied = setTaskChecklists(next, task.id, []);
    expect(emptied.ideas[0]!.progress).toBe(50);
  });

  it("starts with progress that matches the sample checklists", () => {
    for (const task of Object.values(initialBoard).flat())
      if (task.checklists)
        expect(checklistProgress(task.checklists)).toBe(task.progress);
  });
});
