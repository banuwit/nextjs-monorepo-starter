import { describe, expect, it } from "vitest";

import { groupProjectsByStatus } from "@/features/project/utils/project";
import { initialProjects } from "@/mocks/project.mock";

describe("groupProjectsByStatus", () => {
  it("keeps every project once, in workflow order and by start date", () => {
    const groups = groupProjectsByStatus(initialProjects);
    expect(groups.flatMap((group) => group.projects)).toHaveLength(
      initialProjects.length,
    );
    for (const { status, projects } of groups) {
      const dates = projects.map((project) => project.startDate);
      expect(dates).toEqual([...dates].sort());
      expect(projects.every((project) => project.status === status)).toBe(true);
    }
  });

  it("drops empty statuses and leaves the input order alone", () => {
    const only = initialProjects.filter((item) => item.status === "active");
    const before = only.map((item) => item.id);
    expect(groupProjectsByStatus(only).map((group) => group.status)).toEqual([
      "active",
    ]);
    expect(only.map((item) => item.id)).toEqual(before);
    expect(groupProjectsByStatus([])).toEqual([]);
  });
});
