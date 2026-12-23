"use client";

import type { ReactTable } from "@tanstack/react-table";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { SelectFilter } from "@/components/filter/select-filter";
import { DataGridSearchInput } from "@/components/data-grid/data-grid-search-input";
import { Button } from "@/components/ui/button";
import type { User } from "@/mocks/user.mock";

export const userColumnLabels = {
  id: "User ID",
  name: "Name",
  email: "Email",
  gender: "Gender",
  role: "Role",
  joinDate: "Join Date",
  status: "Status",
};

export function ExpansionTableControls({
  table,
}: {
  table: ReactTable<DataGridFeatures, User>;
}) {
  const filter = (key: string, value: string) => {
    table.getColumn(key)?.setFilterValue(value || undefined);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DataGridSearchInput
        placeholder="Search users..."
        value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
        onChange={(value) => filter("name", value)}
      />
      <SelectFilter
        placeholder="Role"
        value={(table.getColumn("role")?.getFilterValue() as string) ?? null}
        onValueChange={(value) => filter("role", value ?? "")}
        options={["admin", "editor", "viewer"].map((value) => ({
          value,
          label: value[0]!.toUpperCase() + value.slice(1),
        }))}
      />
      <SelectFilter
        placeholder="Status"
        value={(table.getColumn("status")?.getFilterValue() as string) ?? null}
        onValueChange={(value) => filter("status", value ?? "")}
        options={["active", "inactive", "pending"].map((value) => ({
          value,
          label: value[0]!.toUpperCase() + value.slice(1),
        }))}
      />
      {table.store.state.columnFilters.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => table.resetColumnFilters()}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
