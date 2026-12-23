"use client";

import {
  CircleCheckIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  CircleDotIcon,
  EyeIcon,
  PencilIcon,
  PlusIcon,
} from "lucide-react";
import { useState } from "react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  initialAccessMatrix,
  permissionPages,
  workspaceMembers,
} from "@/mocks/access-management.mock";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { parentIds } from "@/utils/tree";
import type { NewRoleValues } from "../schemas/new-role.schema";
import type { AccessMatrix } from "../types/access-management";
import {
  countChanges,
  countGrants,
  createRoleId,
  isGrantChanged,
  listPermissionIds,
  toggleGrant,
} from "../utils/access-matrix";
import { NewRoleDialog } from "./new-role-dialog";
import { RoleMemberList } from "./role-member-list";
import { RolePermissionList } from "./role-permission-list";

const permissionIds = listPermissionIds(permissionPages);
const totalPermissions = permissionIds.length;
const parentMenus = parentIds(permissionPages);

const membersOf = (roleId: string) =>
  workspaceMembers.filter((member) => member.roleId === roleId);

export function AccessManagementPage() {
  const [saved, setSaved] = useState<AccessMatrix>(initialAccessMatrix);
  const [draft, setDraft] = useState<AccessMatrix>(initialAccessMatrix);
  const [readOnly, setReadOnly] = useState(false);
  const [activeRoleId, setActiveRoleId] = useState("admin");
  // Shared by the roles, like the collapsed menus.
  const [view, setView] = useState("permissions");
  // Collapsed menus, shared by the roles so switching roles keeps the view.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const changes = countChanges(saved, draft);
  const dirty = changes > 0;
  const changedPages = permissionPages.filter((page) =>
    draft.roles.some((role) =>
      listPermissionIds([page]).some((id) =>
        isGrantChanged(saved, draft, role, id),
      ),
    ),
  ).length;

  useUnsavedChanges(dirty);

  function handleToggle(
    roleId: string,
    pageId: string,
    actionId: string,
    granted: boolean,
  ) {
    setDraft((current) =>
      toggleGrant(current, permissionPages, roleId, pageId, actionId, granted),
    );
  }

  function handleCollapse(pageId: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(pageId)) next.add(pageId);
      return next;
    });
  }

  function handleCreateRole(values: NewRoleValues) {
    const id = createRoleId(values.name, draft.roles);
    setDraft((current) => {
      const base = current.roles.find((role) => role.id === values.baseRoleId);
      const baseGrants = base?.locked
        ? permissionIds
        : (current.grants[values.baseRoleId] ?? []);
      return {
        roles: [
          ...current.roles,
          { id, name: values.name, description: values.description },
        ],
        grants: { ...current.grants, [id]: baseGrants },
      };
    });
    setActiveRoleId(id);
    setNewRoleOpen(false);
    toast.add({
      title: `Role “${values.name}” created`,
      description: "Save changes to apply it to the workspace.",
      type: "success",
    });
  }

  function handleSave() {
    setSaved(draft);
    setConfirmOpen(false);
    toast.add({
      title: "Permissions saved",
      description: "All pages are up to date.",
      type: "success",
    });
  }

  function handleDiscard() {
    setDraft(saved);
    if (!saved.roles.some((role) => role.id === activeRoleId))
      setActiveRoleId("admin");
  }

  return (
    <AppBody>
      <PageHeading title="Access Management" currentPage="Access Management" />

      <section
        aria-labelledby="roles-permissions-title"
        className="flex min-w-0 flex-col rounded-xl border bg-muted/50 p-1"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
          <div className="flex min-w-0 flex-col">
            <h2 id="roles-permissions-title" className="text-sm font-semibold">
              Roles &amp; Permissions
            </h2>
            <p className="text-xs text-muted-foreground">
              {draft.roles.length} roles <span aria-hidden="true">·</span>{" "}
              {totalPermissions} permissions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={!readOnly}
              onClick={() => setReadOnly((value) => !value)}
            >
              {readOnly ? (
                <EyeIcon data-icon="inline-start" />
              ) : (
                <PencilIcon data-icon="inline-start" />
              )}
              {readOnly ? "Viewing" : "Editing"}
            </Button>
            <Button
              size="sm"
              disabled={readOnly}
              onClick={() => setNewRoleOpen(true)}
            >
              <PlusIcon data-icon="inline-start" />
              Create role
            </Button>
          </div>
        </header>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card text-card-foreground">
          {readOnly && (
            <Alert className="rounded-none border-0 border-b">
              <EyeIcon />
              <AlertTitle>View only</AlertTitle>
              <AlertDescription>
                Switch back to Editing to change grants or create roles.
              </AlertDescription>
            </Alert>
          )}

          <Tabs
            orientation="vertical"
            value={activeRoleId}
            onValueChange={(value) => setActiveRoleId(String(value))}
            className="min-w-0 gap-0 max-md:flex-col"
          >
            <div className="shrink-0 p-2 max-md:border-b md:w-52 md:border-r">
              <TabsList className="w-full">
                {draft.roles.map((role) => (
                  <TabsTrigger
                    key={role.id}
                    value={role.id}
                    className="h-8 flex-none gap-1.5 px-2"
                  >
                    <span className="truncate">{role.name}</span>
                    <Badge
                      variant="outline"
                      className="ml-auto h-4.5 min-w-4.5 px-1 tabular-nums text-muted-foreground"
                    >
                      {countGrants(draft, role, permissionPages)}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {draft.roles.map((role) => (
              <TabsContent key={role.id} value={role.id} className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h3 className="text-sm font-semibold">{role.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {role.description}
                      {role.locked && " Always holds every permission."}{" "}
                      <span aria-hidden="true">·</span>{" "}
                      {countGrants(draft, role, permissionPages)} of{" "}
                      {totalPermissions} permissions granted
                    </p>
                    {!role.locked && view === "permissions" && (
                      <p className="text-xs text-muted-foreground">
                        Granting an action also grants View on the menus above
                        it; revoking View also revokes everything below it.
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {view === "permissions" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setCollapsed(collapsed.size ? new Set() : parentMenus)
                        }
                      >
                        {collapsed.size ? (
                          <ChevronsUpDownIcon data-icon="inline-start" />
                        ) : (
                          <ChevronsDownUpIcon data-icon="inline-start" />
                        )}
                        {collapsed.size ? "Expand all" : "Collapse all"}
                      </Button>
                    )}
                    <ToggleGroup
                      aria-label={`Show for ${role.name}`}
                      variant="outline"
                      size="sm"
                      spacing={0}
                      value={[view]}
                      onValueChange={(values) => {
                        if (values[0]) setView(values[0]);
                      }}
                    >
                      <ToggleGroupItem value="permissions">
                        Permissions
                      </ToggleGroupItem>
                      <ToggleGroupItem value="members">
                        Members
                        <span className="tabular-nums text-muted-foreground">
                          {membersOf(role.id).length}
                        </span>
                      </ToggleGroupItem>
                    </ToggleGroup>
                  </div>
                </div>
                {view === "members" ? (
                  <RoleMemberList
                    roleName={role.name}
                    members={membersOf(role.id)}
                  />
                ) : (
                  <RolePermissionList
                    role={role}
                    pages={permissionPages}
                    saved={saved}
                    matrix={draft}
                    readOnly={readOnly}
                    collapsed={collapsed}
                    onCollapse={handleCollapse}
                    onToggle={handleToggle}
                  />
                )}
              </TabsContent>
            ))}
          </Tabs>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2">
            <div
              aria-live="polite"
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              {dirty ? (
                <>
                  <Badge className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200">
                    <CircleDotIcon data-icon="inline-start" />
                    {changes} unsaved
                  </Badge>
                  {changedPages > 0
                    ? `Pending in ${changedPages} ${changedPages === 1 ? "page" : "pages"}`
                    : "New role pending"}
                </>
              ) : (
                <>
                  <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300">
                    <CircleCheckIcon data-icon="inline-start" />
                    Saved
                  </Badge>
                  All pages saved
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={!dirty || readOnly}
                onClick={handleDiscard}
              >
                Discard
              </Button>
              <Button
                size="sm"
                disabled={!dirty || readOnly}
                onClick={() => setConfirmOpen(true)}
              >
                Save changes
              </Button>
            </div>
          </footer>
        </div>
      </section>

      <NewRoleDialog
        open={newRoleOpen}
        onOpenChange={setNewRoleOpen}
        roles={draft.roles}
        onCreate={handleCreateRole}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Save permission changes?</AlertDialogTitle>
            <AlertDialogDescription>
              {changes} {changes === 1 ? "change" : "changes"} will apply
              immediately to every member with the affected roles.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSave}>
              Save changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppBody>
  );
}
