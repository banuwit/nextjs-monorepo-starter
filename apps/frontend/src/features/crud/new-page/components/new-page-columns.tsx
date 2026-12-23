import type { CrudColumn } from "@/components/crud/crud-list";
import { ColorBadge, OptionBadge } from "@/components/color-badge";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import type { CrudChildColumn } from "@/components/crud/crud-child-table";
import type { ParameterOverride } from "@/mocks/crud-model";
import type { NewPageExample } from "../types/new-page-example";
import { environmentOptions } from "../utils/environments";

export const newPageColumns: CrudColumn<NewPageExample>[] = [
  {
    key: "key",
    label: "Key",
    value: (row) => row.key,
    render: (row) =>
      row.color ? (
        <ColorBadge color={row.color} className="max-w-full">
          <span className="truncate">{row.key}</span>
        </ColorBadge>
      ) : (
        row.key
      ),
    width: 220,
  },
  { key: "value", label: "Nilai", value: (row) => row.value, width: 200 },
  {
    key: "type",
    label: "Tipe",
    value: (row) => row.type,
    render: (row) => <Badge variant="outline">{row.type}</Badge>,
    width: 100,
  },
  {
    key: "description",
    label: "Deskripsi",
    value: (row) => row.description,
    width: 250,
  },
  {
    key: "isActive",
    label: "Status",
    value: (row) => (row.isActive ? "Aktif" : "Nonaktif"),
    render: (row) => (
      <StatusBadge tone={row.isActive ? "emerald" : "slate"}>
        {row.isActive ? "Aktif" : "Nonaktif"}
      </StatusBadge>
    ),
    width: 110,
  },
];

/** Kolom tabel anak "Nilai per lingkungan", dipakai form dan halaman detail. */
export const newPageOverrideColumns: CrudChildColumn<ParameterOverride>[] = [
  {
    key: "environment",
    label: "Lingkungan",
    render: (row) => (
      <OptionBadge
        option={
          environmentOptions.find(({ value }) => value === row.environment) ?? {
            label: row.environment,
          }
        }
      />
    ),
  },
  {
    key: "value",
    label: "Nilai",
    render: (row) => (
      <span className="break-all whitespace-normal">{row.value || "–"}</span>
    ),
  },
  { key: "note", label: "Catatan", render: (row) => row.note || "–" },
];
