import { describe, expect, it } from "vitest";

import {
  moveMenu,
  searchMenus,
} from "@/features/table/drag-and-drop/tree/utils/menu-tree";
import { menus } from "@/mocks/menu.mock";
import { descendantIds, flattenTree } from "@/utils/tree";

const order = (rows = menus, collapsed?: Set<string>) =>
  flattenTree(rows, collapsed).map(({ row }) => row.id);

describe("menu tree", () => {
  it("lists children under their parent and hides those of collapsed menus", () => {
    expect(order()).toHaveLength(menus.length);
    expect(order(menus, new Set(["inventory"]))).not.toContain("stock");
    expect(
      flattenTree(menus).find(({ row }) => row.id === "stock")?.depth,
    ).toBe(2);
    expect(descendantIds(menus, "inventory")).toEqual([
      "products",
      "warehouse",
      "stock",
      "transfers",
      "locations",
    ]);
  });

  it("moves a menu with its submenus, also when dropped on a sibling's submenu", () => {
    const moved = moveMenu(menus, "sales", "stock");
    expect(order(moved ?? []).slice(0, 8)).toEqual([
      "dashboard",
      "inventory",
      "products",
      "warehouse",
      "stock",
      "transfers",
      "locations",
      "sales",
    ]);
    const up = moveMenu(menus, "locations", "stock");
    expect(order(up ?? []).slice(8, 11)).toEqual([
      "locations",
      "stock",
      "transfers",
    ]);
  });

  it("refuses to move a menu to another parent", () => {
    expect(moveMenu(menus, "stock", "orders")).toBeNull();
    expect(moveMenu(menus, "orders", "dashboard")).toBeNull();
  });

  it("keeps the ancestors of a match", () => {
    expect(searchMenus(menus, "transfers").map(({ id }) => id)).toEqual([
      "inventory",
      "warehouse",
      "transfers",
    ]);
  });
});
