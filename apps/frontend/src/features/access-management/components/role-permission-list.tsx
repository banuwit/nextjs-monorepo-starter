"use client";

import { ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { descendantIds, flattenTree } from "@/utils/tree";
import type {
  AccessMatrix,
  PermissionPage,
  WorkspaceRole,
} from "../types/access-management";
import {
  hasGrant,
  isGrantChanged,
  listPageActions,
  listPermissionIds,
  permissionId,
} from "../utils/access-matrix";

type RolePermissionListProps = {
  role: WorkspaceRole;
  pages: readonly PermissionPage[];
  saved: AccessMatrix;
  matrix: AccessMatrix;
  readOnly: boolean;
  collapsed: ReadonlySet<string>;
  onCollapse: (pageId: string) => void;
  onToggle: (
    roleId: string,
    pageId: string,
    actionId: string,
    granted: boolean,
  ) => void;
};

/** Menus as a tree; each page shows its own actions as a switch with its label. */
export function RolePermissionList({
  role,
  pages,
  saved,
  matrix,
  readOnly,
  collapsed,
  onCollapse,
  onToggle,
}: RolePermissionListProps) {
  return (
    <ul aria-label={`${role.name} page permissions`} className="divide-y">
      {flattenTree(pages, collapsed).map(
        ({ row: page, depth, hasChildren }) => {
          const actions = listPageActions(page);
          const open = !collapsed.has(page.id);
          // A collapsed menu speaks for the menus hidden under it.
          const hidden = open ? [] : descendantIds(pages, page.id);
          const counted = listPermissionIds([
            page,
            ...pages.filter(({ id }) => hidden.includes(id)),
          ]);
          const granted = counted.filter((id) =>
            hasGrant(matrix, role, id),
          ).length;

          return (
            <li
              key={page.id}
              className="grid gap-3 px-4 py-3 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6"
            >
              <div
                className="flex min-w-0 items-start gap-1.5"
                style={{ paddingInlineStart: `${depth * 1.25}rem` }}
              >
                {hasChildren ? (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="-my-0.5 shrink-0 text-muted-foreground"
                    aria-label={`${open ? "Collapse" : "Expand"} ${page.name}`}
                    aria-expanded={open}
                    onClick={() => onCollapse(page.id)}
                  >
                    <ChevronRightIcon
                      className={cn(
                        "transition-transform motion-reduce:transition-none",
                        open && "rotate-90",
                      )}
                    />
                  </Button>
                ) : (
                  <span aria-hidden="true" className="w-6 shrink-0" />
                )}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium">{page.name}</h3>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {granted}/{counted.length}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {page.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(10.5rem,100%),1fr))] items-center gap-x-4 gap-y-3">
                {actions.map((action) => {
                  const id = permissionId(page.id, action.id);
                  const switchId = `${role.id}-${id}`;
                  const changed = isGrantChanged(saved, matrix, role, id);

                  return (
                    <Field
                      key={action.id}
                      orientation="horizontal"
                      className="w-auto"
                    >
                      <Switch
                        id={switchId}
                        checked={hasGrant(matrix, role, id)}
                        disabled={readOnly || role.locked}
                        onCheckedChange={(checked) =>
                          onToggle(role.id, page.id, action.id, checked)
                        }
                        aria-label={`${action.name} ${page.name} for ${role.name}${role.locked ? " (locked)" : ""}${changed ? " (unsaved)" : ""}`}
                        // Granted reads green; a pending change reads amber until saved or discarded.
                        className={cn(
                          "data-checked:bg-emerald-500 dark:data-checked:bg-emerald-500",
                          changed &&
                            "data-checked:bg-amber-400 data-unchecked:ring-2 data-unchecked:ring-amber-400/60 dark:data-checked:bg-amber-400",
                          role.locked && "data-disabled:opacity-60",
                        )}
                      />
                      <FieldLabel htmlFor={switchId} className="font-medium">
                        {action.name}
                      </FieldLabel>
                    </Field>
                  );
                })}
              </div>
            </li>
          );
        },
      )}
    </ul>
  );
}
