"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
} from "lucide-react";
import { createContext, use, useState } from "react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridRowDragHandle } from "@/components/data-grid/data-grid-row-dnd";
import { SearchFilter } from "@/components/filter/search-filter";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { flattenTree, parentIds, type TreeNode } from "@/utils/tree";

import type { Menu } from "../types/menu";
import { moveMenu, searchMenus } from "../utils/menu-tree";

/** Row state and actions live in context so the column definitions stay stable. */
const MenuTreeContext = createContext<{
  collapsed: ReadonlySet<string>;
  toggle: (id: string) => void;
  setActive: (id: string, isActive: boolean) => void;
}>({ collapsed: new Set(), toggle: () => {}, setActive: () => {} });

function NameCell({ node }: { node: TreeNode<Menu> }) {
  const { collapsed, toggle } = use(MenuTreeContext);
  const { row, depth, hasChildren } = node;
  const open = !collapsed.has(row.id);

  return (
    <div
      className="flex items-center gap-1.5"
      style={{ paddingInlineStart: `${depth * 1.25}rem` }}
    >
      {hasChildren ? (
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground"
          aria-label={`${open ? "Collapse" : "Expand"} ${row.name}`}
          aria-expanded={open}
          onClick={() => toggle(row.id)}
        >
          <ChevronRightIcon
            className={cn(
              "transition-transform motion-reduce:transition-none",
              open && "rotate-90",
            )}
          />
        </Button>
      ) : (
        <span aria-hidden="true" className="size-7 shrink-0" />
      )}
      <span className="font-medium">{row.name}</span>
    </div>
  );
}

function StatusCell({ menu }: { menu: Menu }) {
  const { setActive } = use(MenuTreeContext);
  return (
    <label className="inline-flex items-center gap-2">
      <Switch
        size="sm"
        checked={menu.isActive}
        onCheckedChange={(checked) => setActive(menu.id, checked)}
        aria-label={`${menu.name} active`}
      />
      <span
        aria-hidden="true"
        className={cn("text-xs", !menu.isActive && "text-muted-foreground")}
      >
        {menu.isActive ? "Active" : "Inactive"}
      </span>
    </label>
  );
}

const columns: ColumnDef<DataGridFeatures, TreeNode<Menu>>[] = [
  {
    id: "drag",
    header: () => <span className="sr-only">Reorder</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <DataGridRowDragHandle label={`Reorder ${row.original.row.name}`} />
    ),
  },
  {
    id: "name",
    header: () => <DataGridHeader title="Name" />,
    cell: ({ row }) => <NameCell node={row.original} />,
  },
  {
    id: "path",
    header: () => <DataGridHeader title="Path" />,
    cell: ({ row }) =>
      row.original.row.path ? (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.row.path}
        </span>
      ) : (
        <StatusBadge>Group</StatusBadge>
      ),
  },
  {
    id: "status",
    header: () => <DataGridHeader title="Status" />,
    cell: ({ row }) => <StatusCell menu={row.original.row} />,
  },
];

export function TreeMenuTable({ menus: initialMenus }: { menus: Menu[] }) {
  const [menus, setMenus] = useState(initialMenus);
  const [query, setQuery] = useState("");
  // Everything starts expanded, so only the collapsed menus are tracked.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const searching = query.trim() !== "";

  function toggle(id: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function reorder(activeId: string, overId: string) {
    // The new place among hidden siblings would be a guess.
    const next = searching ? null : moveMenu(menus, activeId, overId);
    if (next) setMenus(next);
    else
      toast.add({
        type: "warning",
        title: "Menu not moved",
        description: searching
          ? "Clear the search to change the order."
          : "A menu can only move within the same parent.",
      });
  }

  return (
    <MenuTreeContext
      value={{
        // Search results are always shown, also inside a collapsed menu.
        collapsed: searching ? new Set() : collapsed,
        toggle,
        setActive: (id, isActive) =>
          setMenus((current) =>
            current.map((menu) =>
              menu.id === id ? { ...menu, isActive } : menu,
            ),
          ),
      }}
    >
      <DataGridClient
        columns={columns}
        data={flattenTree(
          searchMenus(menus, query),
          searching ? undefined : collapsed,
        )}
        getRowId={(node) => node.row.id}
        onRowReorder={reorder}
        pagination="none"
        showVisibilityToggle={false}
        showHeaderVisibilityToggle={false}
        filterSlot={
          <SearchFilter
            placeholder="Search name or path..."
            onValueChange={setQuery}
          />
        }
        actions={
          <>
            <Button
              variant="outline"
              disabled={searching || collapsed.size === 0}
              onClick={() => setCollapsed(new Set())}
            >
              <ChevronsUpDownIcon data-icon="inline-start" />
              Expand all
            </Button>
            <Button
              variant="outline"
              disabled={searching}
              onClick={() => setCollapsed(parentIds(menus))}
            >
              <ChevronsDownUpIcon data-icon="inline-start" />
              Collapse all
            </Button>
          </>
        }
        emptyTitle="No menus found"
        emptyDescription="Try another name or path."
      />
    </MenuTreeContext>
  );
}
