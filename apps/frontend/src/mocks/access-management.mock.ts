import type {
  AccessMatrix,
  PermissionPage,
  WorkspaceMember,
} from "@/features/access-management/types/access-management";

import { users } from "./user.mock";

/**
 * Menus of the app as a tree (`parentId`). Every page has view, create, edit, and delete;
 * `extraActions` lists the custom ones. Permission ids are `<page id>.<action id>`.
 */
export const permissionPages: PermissionPage[] = [
  {
    id: "projects",
    name: "Projects",
    description: "All workspace projects",
    extraActions: [
      { id: "move", name: "Move" },
      { id: "archive", name: "Archive" },
      { id: "export", name: "Export" },
    ],
  },
  {
    id: "administration",
    name: "Administration",
    description: "People and workspace setup",
    group: true,
  },
  {
    id: "members",
    name: "Members",
    description: "Directory of workspace members",
    parentId: "administration",
    extraActions: [
      { id: "import", name: "Import" },
      { id: "export", name: "Export" },
      { id: "approve", name: "Approve invites" },
      { id: "transfer", name: "Transfer owner" },
    ],
  },
  {
    id: "roles",
    name: "Roles",
    description: "Custom roles and what they grant",
    parentId: "administration",
  },
  {
    id: "settings",
    name: "Settings",
    description: "Workspace configuration",
    parentId: "administration",
    extraActions: [{ id: "domains", name: "Manage domains" }],
  },
  {
    id: "api-keys",
    name: "API keys",
    description: "Keys scoped to one project",
    parentId: "settings",
    extraActions: [{ id: "rotate", name: "Rotate" }],
  },
  {
    id: "sso",
    name: "SSO",
    description: "Identity provider connection",
    parentId: "settings",
    extraActions: [
      { id: "scim", name: "Manage SCIM" },
      { id: "enforce", name: "Enforce SSO" },
    ],
  },
  {
    id: "audit",
    name: "Audit log",
    description: "Sign-ins and sensitive changes",
    parentId: "administration",
    extraActions: [
      { id: "export", name: "Export" },
      { id: "stream", name: "Stream to SIEM" },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    description: "Invoices, payment, and the plan",
    extraActions: [
      { id: "export", name: "Export invoices" },
      { id: "plan", name: "Change plan" },
    ],
  },
];

const allPermissionIds = permissionPages.flatMap((page) =>
  (page.group
    ? ["view"]
    : [
        "view",
        "create",
        "edit",
        "delete",
        ...(page.extraActions ?? []).map(({ id }) => id),
      ]
  ).map((actionId) => `${page.id}.${actionId}`),
);

export const initialAccessMatrix = {
  roles: [
    {
      id: "owner",
      name: "Owner",
      description: "Full control of the workspace.",
      locked: true,
    },
    {
      id: "admin",
      name: "Admin",
      description: "Manages members, roles, and security.",
    },
    {
      id: "member",
      name: "Member",
      description: "Works on projects day to day.",
    },
    {
      id: "billing",
      name: "Billing",
      description: "Handles invoices and the plan.",
    },
    {
      id: "guest",
      name: "Guest",
      description: "Read-only access to shared work.",
    },
    {
      id: "support",
      name: "Support",
      description: "Helps members with their accounts.",
    },
  ],
  grants: {
    owner: allPermissionIds,
    admin: allPermissionIds.filter(
      (id) =>
        !["members.transfer", "settings.delete", "billing.plan"].includes(id),
    ),
    member: [
      "administration.view",
      "members.view",
      "members.create",
      "roles.view",
      "projects.view",
      "projects.create",
      "settings.view",
      "api-keys.view",
    ],
    billing: [
      "administration.view",
      "members.view",
      "billing.view",
      "billing.create",
      "billing.edit",
      "billing.delete",
      "billing.plan",
      "projects.view",
    ],
    guest: ["administration.view", "members.view", "projects.view"],
    support: [
      "administration.view",
      "members.view",
      "roles.view",
      "audit.view",
      "sso.view",
      "settings.view",
    ],
  },
} satisfies AccessMatrix;

/** One owner, a few people in the special roles, and everyone else a member. */
const specialRoles = [
  "owner",
  "admin",
  "admin",
  "admin",
  "billing",
  "billing",
  "support",
  "support",
  "support",
  "guest",
  "guest",
];

export const workspaceMembers: WorkspaceMember[] = users.map(
  ({ id, name, email }, index) => ({
    id,
    name,
    email,
    roleId: specialRoles[index] ?? "member",
  }),
);
