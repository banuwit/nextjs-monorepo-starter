"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeaderSort } from "@/components/data-grid/data-grid-header-sort";
import { SearchFilter } from "@/components/filter/search-filter";
import { PersonAvatar } from "@/components/person-avatar";

import type { WorkspaceMember } from "../types/access-management";

const columns: ColumnDef<DataGridFeatures, WorkspaceMember>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataGridHeaderSort column={column} title="Name" />,
    cell: ({ row }) => (
      <span className="flex items-center gap-2 font-medium">
        <PersonAvatar name={row.original.name} size="sm" />
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => (
      <DataGridHeaderSort column={column} title="Email" />
    ),
  },
];

/** Who holds this role. Read-only: people change role on their own record. */
export function RoleMemberList({
  roleName,
  members,
}: {
  roleName: string;
  members: WorkspaceMember[];
}) {
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  return (
    <div className="p-4">
      <DataGridClient
        columns={columns}
        data={members.filter(({ name, email }) =>
          `${name} ${email}`.toLowerCase().includes(text),
        )}
        getRowId={(member) => member.id}
        resetPageKey={text}
        pagination="simple"
        defaultPageSize={10}
        showVisibilityToggle={false}
        showHeaderVisibilityToggle={false}
        tableProps={{ "aria-label": `${roleName} members` }}
        filterSlot={
          <SearchFilter
            placeholder="Search name or email..."
            onValueChange={setQuery}
          />
        }
        emptyTitle={text ? "No matching members" : "No members yet"}
        emptyDescription={
          text
            ? "Change the search or clear it."
            : `Nobody holds the ${roleName} role.`
        }
      />
    </div>
  );
}
