"use client";

import { useState } from "react";
import { CircleCheckIcon, CircleMinusIcon } from "lucide-react";

import { CrudResource } from "@/components/crud/crud-resource";
import { DateRangeFilter } from "@/components/filter/date-range-filter";
import { dateRangePresets } from "@/components/filter/date-range-presets";
import { SelectFilter } from "@/components/filter/select-filter";
import type { SelectOption } from "@/components/filter/types";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { crudExampleDeleteBlock } from "@/mocks/crud-examples-change";
import { useCrudExamples } from "@/mocks/use-crud-examples";
import { useUrlState } from "@/hooks/use-url-state";
import type { NewPageExample } from "../types/new-page-example";
import {
  filterNewPageExamples,
  newPageFilterParams,
  readNewPageFilters,
} from "../utils/new-page-filters";
import { NewPageCard } from "./new-page-card";
import { newPageColumns } from "./new-page-columns";
import { NewPageDataActions } from "./new-page-data-actions";
import { NewPageForm } from "./new-page-form";
import { NewPageSummary } from "./new-page-summary";

const typeOptions = [
  { value: "string", label: "string", description: "Teks bebas" },
  { value: "number", label: "number", description: "Angka" },
  { value: "boolean", label: "boolean", description: "true atau false" },
  { value: "json", label: "json", description: "Objek atau array JSON" },
];
const statusOptions: SelectOption[] = [
  { value: "active", label: "Aktif", tone: "emerald" },
  { value: "inactive", label: "Nonaktif", tone: "slate" },
];
const presetLabels = {
  last7Days: "7 hari terakhir",
  last30Days: "30 hari terakhir",
  thisMonth: "Bulan ini",
  lastMonth: "Bulan lalu",
  last3Months: "3 bulan terakhir",
  last6Months: "6 bulan terakhir",
  thisYear: "Tahun ini",
  lastYear: "Tahun lalu",
};

export function NewPageListPage() {
  const { data, ready, error, reload, commit } = useCrudExamples();
  const [filters, setFilters] = useUrlState({
    parse: readNewPageFilters,
    format: newPageFilterParams,
  });
  const [presets] = useState(() =>
    dateRangePresets(new Date(), { labels: presetLabels }),
  );

  const rows = filterNewPageExamples(data, filters);

  return (
    <CrudResource<NewPageExample>
      title="Data"
      heading="New Page"
      pattern="page"
      basePath="/crud/new-page"
      rows={rows}
      ready={ready}
      error={error}
      reload={reload}
      columns={newPageColumns}
      searchPlaceholder="Cari key parameter..."
      pinFirstColumn
      label={(row) => row.key}
      headerActions={
        <NewPageDataActions
          data={data}
          rows={rows}
          ready={ready}
          commit={commit}
        />
      }
      rowMenuItems={(row) => (
        <DropdownMenuItem
          onClick={() =>
            commit({
              type: "save",
              isNew: false,
              expectedUpdatedAt: row.updatedAt,
              record: {
                ...row,
                isActive: !row.isActive,
                updatedAt: new Date().toISOString(),
              },
            })
          }
        >
          {row.isActive ? <CircleMinusIcon /> : <CircleCheckIcon />}
          {row.isActive ? "Nonaktifkan" : "Aktifkan"}
        </DropdownMenuItem>
      )}
      galleryCard={(row, actions) => (
        <NewPageCard row={row} actions={actions} />
      )}
      summary={<NewPageSummary rows={ready ? data : []} />}
      filtersActive={!!(filters.type || filters.status)}
      filterSlot={
        <>
          <SelectFilter
            placeholder="Tipe"
            options={typeOptions}
            value={filters.type}
            onValueChange={(type) => setFilters({ ...filters, type })}
          />
          <SelectFilter
            placeholder="Status"
            options={statusOptions}
            value={filters.status}
            onValueChange={(status) => setFilters({ ...filters, status })}
          />
        </>
      }
      moreFilters={
        <DateRangeFilter
          placeholder="Diperbarui"
          presets={presets}
          value={filters.updated}
          onValueChange={(updated) => setFilters({ ...filters, updated })}
        />
      }
      moreFiltersActive={filters.updated ? 1 : 0}
      resetPageKey={filters}
      pagination="advance"
      defaultPageSize={5}
      pageSizeOptions={[5, 10, 20]}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      deleteBlockedReason={crudExampleDeleteBlock}
      form={(props) => <NewPageForm {...props} />}
    />
  );
}
