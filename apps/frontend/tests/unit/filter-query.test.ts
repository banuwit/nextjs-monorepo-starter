import { describe, expect, it } from "vitest";

import { matchesFilterNode } from "@/components/filter/advanced/filter-query";
import type { FilterNode } from "@/components/reui/filters/filters-types";

const row = {
  status: "Active",
  score: 75,
  tags: ["design", "web"],
  verified: false,
  joined: "2025-06-15",
};
const read = (item: typeof row, path: string[]) =>
  item[path[0] as keyof typeof row];

const rule = (
  field: string,
  operator: string,
  value?: unknown,
  negated?: boolean,
): FilterNode => ({
  id: `${field}-${operator}`,
  type: "rule",
  path: [field],
  operator,
  value,
  negated,
});
const group = (combinator: "and" | "or", ...rules: FilterNode[]): FilterNode => ({
  id: combinator,
  type: "group",
  combinator,
  rules,
});
const matches = (node: FilterNode) => matchesFilterNode(row, node, read);

describe("matchesFilterNode", () => {
  it.each([
    [rule("status", "is_any_of", ["active"]), true],
    [rule("status", "is_not", "active"), false],
    [rule("score", "between", [60, 100]), true],
    [rule("score", "gt", 75), false],
    [rule("tags", "has_all_of", ["web", "design"]), true],
    [rule("tags", "has_none_of", ["web"]), false],
    [rule("verified", "is", false), true],
    [rule("joined", "is_before", { date: "2025-07-01" }), true],
    [rule("joined", "is_after", { date: "2025-07-01" }), false],
  ])("%o matches: %s", (node, expected) => {
    expect(matches(node)).toBe(expected);
  });

  it("ignores unfinished rules", () => {
    expect(matches(rule("status", "is_any_of", []))).toBe(true);
    expect(matches(rule("status", "", "x"))).toBe(true);
  });

  it("honours negation", () => {
    expect(matches(rule("status", "is", "active", true))).toBe(false);
  });

  it("combines nested AND/OR groups", () => {
    const miss = rule("score", "lt", 10);
    const hit = rule("status", "is", "active");
    expect(matches(group("and", hit, group("or", miss, hit)))).toBe(true);
    expect(matches(group("and", hit, group("or", miss)))).toBe(false);
    expect(matches(group("or", miss, miss))).toBe(false);
    expect(matches(group("and"))).toBe(true);
  });
});
