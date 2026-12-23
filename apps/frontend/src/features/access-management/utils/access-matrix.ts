import { ancestorIds, descendantIds } from "@/utils/tree";

import type {
  AccessMatrix,
  PermissionAction,
  PermissionPage,
  WorkspaceRole,
} from "../types/access-management";

const viewAction: PermissionAction = { id: "view", name: "View" };

/** Required on every page, always shown first and in this order. */
export const standardActions: readonly PermissionAction[] = [
  viewAction,
  { id: "create", name: "Create" },
  { id: "edit", name: "Edit" },
  { id: "delete", name: "Delete" },
];

/** Standard actions followed by the page's custom ones; a group can only be viewed. */
export function listPageActions(page: PermissionPage) {
  if (page.group) return [viewAction];
  return [...standardActions, ...(page.extraActions ?? [])];
}

export function permissionId(pageId: string, actionId: string) {
  return `${pageId}.${actionId}`;
}

export function listPermissionIds(pages: readonly PermissionPage[]) {
  return pages.flatMap((page) =>
    listPageActions(page).map((action) => permissionId(page.id, action.id)),
  );
}

export function hasGrant(
  matrix: AccessMatrix,
  role: WorkspaceRole,
  permissionId: string,
) {
  return (
    role.locked || (matrix.grants[role.id]?.includes(permissionId) ?? false)
  );
}

/**
 * Switches one action and keeps the menu reachable: granting it also grants "view" on its page
 * and every menu above; revoking "view" also revokes the page's other actions and every menu below.
 */
export function toggleGrant(
  matrix: AccessMatrix,
  pages: readonly PermissionPage[],
  roleId: string,
  pageId: string,
  actionId: string,
  granted: boolean,
): AccessMatrix {
  const current = matrix.grants[roleId] ?? [];
  let next: string[];
  if (granted) {
    const views = [pageId, ...ancestorIds(pages, pageId)].map((id) =>
      permissionId(id, viewAction.id),
    );
    next = [...new Set([...current, ...views, permissionId(pageId, actionId)])];
  } else {
    const hidden = new Set([pageId, ...descendantIds(pages, pageId)]);
    const revoked = new Set(
      actionId === viewAction.id
        ? listPermissionIds(pages.filter((page) => hidden.has(page.id)))
        : [permissionId(pageId, actionId)],
    );
    next = current.filter((id) => !revoked.has(id));
  }
  return { ...matrix, grants: { ...matrix.grants, [roleId]: next } };
}

export function countGrants(
  matrix: AccessMatrix,
  role: WorkspaceRole,
  pages: readonly PermissionPage[],
) {
  return listPermissionIds(pages).filter((id) => hasGrant(matrix, role, id))
    .length;
}

/** Number of pending edits: new roles count once, plus each switched cell. */
export function countChanges(saved: AccessMatrix, draft: AccessMatrix) {
  return draft.roles.reduce((total, role) => {
    const savedRole = saved.roles.some((item) => item.id === role.id);
    if (!savedRole) return total + 1;
    const before = saved.grants[role.id] ?? [];
    const after = draft.grants[role.id] ?? [];
    const added = after.filter((id) => !before.includes(id)).length;
    const removed = before.filter((id) => !after.includes(id)).length;
    return total + added + removed;
  }, 0);
}

export function createRoleId(name: string, roles: readonly WorkspaceRole[]) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "role";
  let id = base;
  for (let suffix = 2; roles.some((role) => role.id === id); suffix += 1) {
    id = `${base}-${suffix}`;
  }
  return id;
}

/** True when a cell differs from the last saved matrix, so it can be highlighted as pending. */
export function isGrantChanged(
  saved: AccessMatrix,
  draft: AccessMatrix,
  role: WorkspaceRole,
  permissionId: string,
) {
  const savedRole = saved.roles.find((item) => item.id === role.id);
  const before = savedRole ? hasGrant(saved, savedRole, permissionId) : false;
  return before !== hasGrant(draft, role, permissionId);
}
