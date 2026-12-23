import { format } from "date-fns";

import type { DateRangeValue } from "@/components/filter/date-range-filter";
import type { NewPageExample } from "../types/new-page-example";

export type NewPageFilters = {
  type: string | null;
  status: string | null;
  updated: DateRangeValue;
};

export const emptyNewPageFilters: NewPageFilters = {
  type: null,
  status: null,
  updated: null,
};

/** Tanggal dibandingkan menurut zona waktu pengguna, inklusif di kedua ujung. */
export function filterNewPageExamples(
  rows: NewPageExample[],
  { type, status, updated }: NewPageFilters,
) {
  return rows.filter((row) => {
    if (type && row.type !== type) return false;
    if (status && row.isActive !== (status === "active")) return false;
    if (!updated) return true;
    const day = format(new Date(row.updatedAt), "yyyy-MM-dd");
    return day >= updated.from && day <= updated.to;
  });
}
