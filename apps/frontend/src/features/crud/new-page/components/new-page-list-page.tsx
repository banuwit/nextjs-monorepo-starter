"use client";

import { useState } from "react";

import { CrudResource } from "@/components/crud/crud-resource";
import { DateRangeFilter } from "@/components/filter/date-range-filter";
import { dateRangePresets } from "@/components/filter/date-range-presets";
import { SelectFilter } from "@/components/filter/select-filter";
import { useCrudExamples } from "@/mocks/use-crud-examples";
import type { NewPageExample } from "../types/new-page-example";
import {
  emptyNewPageFilters,
  filterNewPageExamples,
} from "../utils/new-page-filters";
import { newPageColumns } from "./new-page-columns";
import { NewPageForm } from "./new-page-form";
import { NewPageSummary } from "./new-page-summary";

const typeOptions = ["string", "number", "boolean", "json"].map((value) => ({
  value,
  label: value,
}));
const statusOptions = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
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
  const [filters, setFilters] = useState(emptyNewPageFilters);
  const [presets] = useState(() =>
    dateRangePresets(new Date(), { labels: presetLabels }),
  );

  return (
    <CrudResource<NewPageExample>
      title="Data"
      heading="New Page"
      pattern="page"
      basePath="/crud/new-page"
      rows={filterNewPageExamples(data, filters)}
      ready={ready}
      error={error}
      reload={reload}
      columns={newPageColumns}
      label={(row) => row.key}
      summary={<NewPageSummary rows={ready ? data : []} />}
      filtersActive={
        !!(filters.type || filters.status || filters.updated)
      }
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
          <DateRangeFilter
            placeholder="Diperbarui"
            presets={presets}
            value={filters.updated}
            onValueChange={(updated) => setFilters({ ...filters, updated })}
          />
        </>
      }
      pagination="advance"
      defaultPageSize={5}
      pageSizeOptions={[5, 10, 20]}
      onSave={(record, isNew, expectedUpdatedAt) =>
        commit({ type: "save", record, isNew, expectedUpdatedAt })
      }
      onDelete={(record) => commit({ type: "delete", id: record.id })}
      form={(props) => <NewPageForm {...props} />}
    />
  );
}
