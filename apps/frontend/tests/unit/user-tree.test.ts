import { describe, expect, it } from "vitest";

import {
  buildUserTree,
  emptyTreeFilters,
  filterUserTree,
  flattenUserTree,
  getExpandedTreeIds,
} from "@/features/table/group/tree/utils/user-tree";
import { users as allUsers } from "@/mocks/user.mock";

const base = allUsers[0]!;
const user = (id: string, managerId?: string) => ({
  ...base,
  id,
  name: `Name ${id}`,
  email: `${id}@example.com`,
  managerId,
});
const ids = (nodes: ReturnType<typeof buildUserTree>) =>
  flattenUserTree(nodes, getExpandedTreeIds(nodes, Infinity)).map(
    (node) => node.user.id,
  );

describe("reporting tree", () => {
  const people = [user("a"), user("b", "a"), user("c", "b"), user("d", "a")];

  it("counts direct and total reports", () => {
    const [root] = buildUserTree(people);
    expect(root).toMatchObject({ directReports: 2, totalReports: 3 });
    expect(ids(buildUserTree(people))).toEqual(["a", "b", "c", "d"]);
  });

  it("keeps every user when a manager is missing or managers form a loop", () => {
    const broken = [user("a", "gone"), user("b", "c"), user("c", "b")];
    expect(ids(buildUserTree(broken)).sort()).toEqual(["a", "b", "c"]);
  });

  it("keeps the managers above a match and marks them as context", () => {
    const filtered = filterUserTree(buildUserTree(people), {
      ...emptyTreeFilters,
      search: "name c",
    });
    expect(ids(filtered)).toEqual(["a", "b", "c"]);
    expect(filtered[0]?.matchesFilter).toBe(false);
  });

  it("hides the reports of a collapsed manager", () => {
    const tree = buildUserTree(people);
    expect(
      flattenUserTree(tree, getExpandedTreeIds(tree, 1)).map((n) => n.user.id),
    ).toEqual(["a", "b", "d"]);
  });
});
