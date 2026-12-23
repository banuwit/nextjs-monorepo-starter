import { beforeEach, describe, expect, it } from "vitest";

import {
  boardFromTasks,
  flattenBoard,
  placeTask,
  reconcileOrders,
  toBoard,
} from "@/features/task/utils/task-board";
import {
  getFeatureOptions,
  getMemberOptions,
  getMilestoneOptions,
  getTagOptions,
  setTaskProjects,
  updateProjectList,
} from "@/features/task/utils/task-options";
import { getTaskEditErrors } from "@/features/task/utils/task-table";
import { initialTasks, taskProjects } from "@/mocks/task.mock";

const values = (options: { value: string }[]) =>
  options.map((option) => option.value);

beforeEach(() => setTaskProjects(taskProjects));

describe("sample tasks", () => {
  it("are valid and only use names of their own project", () => {
    expect(getTaskEditErrors(flattenBoard(toBoard(initialTasks)))).toEqual({});
    for (const task of initialTasks) {
      expect(values(getFeatureOptions(task.projectId))).toContain(task.feature);
      expect(values(getMilestoneOptions(task.projectId))).toContain(
        task.milestone,
      );
      expect(["", ...values(getMemberOptions(task.projectId))]).toContain(
        task.personInCharge,
      );
      const tags = values(getTagOptions(task.projectId));
      expect(task.tags.filter((tag) => !tags.includes(tag))).toEqual([]);
    }
  });

  it("stay unchanged when a board edits its lists", () => {
    updateProjectList("feature", "prj-001", () => []);
    expect(getFeatureOptions("prj-001")).toEqual([]);
    setTaskProjects(taskProjects);
    expect(getFeatureOptions("prj-001")).not.toEqual([]);
  });
});

describe("manual order", () => {
  it("places a task before another one and keeps the rest", () => {
    const tasks = flattenBoard(toBoard(initialTasks));
    const [first, second, third] = tasks;
    const moved = placeTask(tasks, third!.id, { beforeId: second!.id });
    expect(flattenBoard(boardFromTasks(moved)).slice(0, 3)).toMatchObject([
      { id: first!.id },
      { id: third!.id },
      { id: second!.id },
    ]);
  });

  it("gives a card moved inside its column an order between its neighbours", () => {
    const board = toBoard(initialTasks);
    const [a, b, c, ...rest] = board.done;
    const next = reconcileOrders({ ...board, done: [a!, c!, b!, ...rest] });
    const orders = next.done.map((task) => task.order);
    expect(orders).toEqual([...orders].sort((x, y) => x - y));
    expect(next.done.map((task) => task.id).slice(0, 3)).toEqual([
      a!.id,
      c!.id,
      b!.id,
    ]);
  });
});
