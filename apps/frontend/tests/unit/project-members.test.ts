import { describe, expect, it } from "vitest";

import {
  getProjectErrors,
  parseProjectStorage,
} from "@/features/project/utils/project";
import { featuresOf, membersOf } from "@/features/project/utils/project-board";
import { withStoredMembers } from "@/mocks/project-members";
import { initialProjects } from "@/mocks/project.mock";
import { initialTasks, taskProjects } from "@/mocks/task.mock";

const [project] = initialProjects;
if (!project) throw new Error("no project");
const store = (item: object) =>
  JSON.stringify({ version: 1, projects: [{ ...project, ...item }] });
const members = [{ label: "Rohan Iyer", role: "Mobile engineer" }];
const boardMembers = (raw: string | null) =>
  withStoredMembers(raw).find(({ value }) => value === project.id)?.members;

describe("project members", () => {
  it("reads projects saved before members existed, with the sample members", () => {
    const [old] = parseProjectStorage(store({}));
    expect(old && membersOf(old)).toEqual(boardMembers(null));
    expect(membersOf({ ...project, id: "new" })).toEqual([]);
  });

  it("gives the board the saved members, also when all were removed", () => {
    expect(boardMembers(store({ members }))).toEqual(members);
    expect(boardMembers(store({ members: [] }))).toEqual([]);
  });

  it("refuses broken members and keeps the board on the sample", () => {
    for (const bad of [
      "x",
      [null],
      [{ label: "", role: "QA" }],
      [...members, ...members],
    ]) {
      expect(() => parseProjectStorage(store({ members: bad }))).toThrow();
      expect(boardMembers(store({ members: bad }))).toEqual(boardMembers(null));
    }
    for (const raw of ["{", "null", '{"projects":[null]}'])
      expect(withStoredMembers(raw)).toEqual(taskProjects);
    expect(getProjectErrors({ ...project, members })).toEqual({});
  });

  it("counts every task of the project under a feature", () => {
    const total = featuresOf(project.id).reduce(
      (sum, { taskCount }) => sum + taskCount,
      0,
    );
    expect(total).toBe(
      initialTasks.filter(({ projectId }) => projectId === project.id).length,
    );
  });
});
