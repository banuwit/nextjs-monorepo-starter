import { describe, expect, it } from "vitest";

import {
  projectPriorities,
  projectSortKeys,
  projectValueOptions,
  selectProjects,
  sortProjects,
} from "@/features/project/utils/project";
import { initialProjects } from "@/mocks/project.mock";

const all = {
  query: "",
  status: "all",
  priority: "all",
  owner: null,
  client: null,
};

describe("project list", () => {
  it("sorts by every column, both ways, without changing the input", () => {
    const before = initialProjects.map(({ id }) => id);
    for (const key of projectSortKeys) {
      const values = (desc: boolean) =>
        sortProjects(initialProjects, { key, desc }).map((item) => item[key]);
      expect(values(true)).toEqual(values(false).reverse());
    }
    expect(initialProjects.map(({ id }) => id)).toEqual(before);
    expect(sortProjects(initialProjects, null)).toBe(initialProjects);
  });

  it("sorts priority by importance and progress as a number", () => {
    const priorities = sortProjects(initialProjects, {
      key: "priority",
      desc: false,
    }).map(({ priority }) => priority);
    expect([...new Set(priorities)]).toEqual(Object.keys(projectPriorities));
    const progress = sortProjects(initialProjects, {
      key: "progress",
      desc: false,
    }).map((item) => item.progress);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
  });

  it("filters by owner and client together", () => {
    const rows = selectProjects(initialProjects, {
      ...all,
      owner: "Nora Bennett",
      client: "Internal",
    });
    expect(rows.length).toBeGreaterThan(0);
    expect(
      rows.every(
        ({ owner, client }) =>
          owner === "Nora Bennett" && client === "Internal",
      ),
    ).toBe(true);
    expect(selectProjects(initialProjects, all)).toEqual(initialProjects);
  });

  it("offers each value once and leaves out an empty client", () => {
    const [first] = initialProjects;
    if (!first) throw new Error("no project");
    expect(
      projectValueOptions([first, first, { ...first, client: "" }], "client"),
    ).toEqual([{ value: first.client, label: first.client }]);
  });
});
