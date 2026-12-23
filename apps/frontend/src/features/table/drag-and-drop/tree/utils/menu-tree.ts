import { reorderDataGridItems } from "@/components/data-grid/data-grid-reordering";
import { ancestorIds } from "@/utils/tree";

import type { Menu } from "../types/menu";

/** Menus whose name or path contains the text, with their ancestors so the tree stays readable. */
export function searchMenus(menus: Menu[], query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return menus;
  const shown = new Set(
    menus
      .filter((menu) =>
        `${menu.name} ${menu.path ?? ""}`.toLowerCase().includes(text),
      )
      .flatMap((menu) => [menu.id, ...ancestorIds(menus, menu.id)]),
  );
  return menus.filter((menu) => shown.has(menu.id));
}

/**
 * Moves a menu among its siblings; its submenus follow. Dropping on a submenu of a sibling counts
 * as dropping on that sibling. `null` when the target is under another parent.
 */
export function moveMenu(
  menus: Menu[],
  activeId: string,
  overId: string,
): Menu[] | null {
  const parentOf = (id: string) =>
    menus.find((menu) => menu.id === id)?.parentId;
  const parentId = parentOf(activeId);
  const target = [overId, ...ancestorIds(menus, overId)].find(
    (id) => parentOf(id) === parentId,
  );
  if (!target) return null;
  // Sibling order is list order, so moving the one record is enough.
  return reorderDataGridItems(menus, activeId, target, (menu) => menu.id);
}
