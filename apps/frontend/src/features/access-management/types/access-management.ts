export type WorkspaceRole = {
  id: string;
  name: string;
  description: string;
  /** Locked roles always hold every permission and cannot be edited. */
  locked?: boolean;
};

/** A person in the workspace; everyone holds one role. */
export type WorkspaceMember = {
  id: string;
  name: string;
  email: string;
  roleId: string;
};

/** One switch on a page. */
export type PermissionAction = {
  /** Unique within its page; the permission id is `<page id>.<action id>`. */
  id: string;
  name: string;
};

/**
 * A menu page. Every page has the standard actions (view, create, edit, delete);
 * `extraActions` adds custom ones such as import, export, approval, or move. Extra ids
 * must not reuse a standard id. Pages under the same parent keep their list order.
 */
export type PermissionPage = {
  id: string;
  name: string;
  description: string;
  /** The menu this one sits under; none for a top-level menu. */
  parentId?: string;
  /** Only holds other menus, so "view" is its one action. */
  group?: boolean;
  extraActions?: PermissionAction[];
};

/** Permission ids granted to each role, keyed by role id. */
export type RoleGrants = Record<string, readonly string[]>;

export type AccessMatrix = {
  roles: WorkspaceRole[];
  grants: RoleGrants;
};
