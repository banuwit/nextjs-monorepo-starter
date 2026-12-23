"use client";

import { SelectFilter } from "@/components/filter/select-filter";
import { DataGridSearchInput } from "@/components/data-grid/data-grid-search-input";
import { Button } from "@/components/ui/button";
import { emptySectionFilters } from "../utils/user-sections";
import type { SectionFilters } from "../types/user-sections";

export function SectionTableControls({
  filters,
  onFiltersChange,
}: {
  filters: SectionFilters;
  onFiltersChange: (filters: SectionFilters) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DataGridSearchInput
        placeholder="Search users..."
        value={filters.search}
        onChange={(search) => onFiltersChange({ ...filters, search })}
      />
      <SelectFilter
        placeholder="Gender"
        value={filters.gender === "all" ? null : filters.gender}
        onValueChange={(gender) =>
          onFiltersChange({
            ...filters,
            gender: (gender ?? "all") as SectionFilters["gender"],
          })
        }
        options={[
          { value: "male", label: "Male" },
          { value: "female", label: "Female" },
        ]}
      />
      <SelectFilter
        placeholder="Status"
        value={filters.status === "all" ? null : filters.status}
        onValueChange={(status) =>
          onFiltersChange({
            ...filters,
            status: (status ?? "all") as SectionFilters["status"],
          })
        }
        options={[
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
          { value: "pending", label: "Pending" },
        ]}
      />
      {(filters.search ||
        filters.gender !== "all" ||
        filters.status !== "all") && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onFiltersChange(emptySectionFilters)}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
