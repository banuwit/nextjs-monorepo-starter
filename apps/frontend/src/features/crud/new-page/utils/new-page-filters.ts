import { format } from "date-fns";

import type { DateRangeValue } from "@/components/filter/date-range-filter";
import { oneOf, readDateRange, type UrlParams } from "@/utils/url-params";
import type { NewPageExample } from "../types/new-page-example";

export type NewPageFilters = {
  type: string | null;
  status: string | null;
  updated: DateRangeValue;
};

/** Filter dari alamat halaman; nilai yang tidak dikenal diabaikan. */
export function readNewPageFilters(params: URLSearchParams): NewPageFilters {
  return {
    type: oneOf(params.get("type"), ["string", "number", "boolean", "json"]),
    status: oneOf(params.get("status"), ["active", "inactive"]),
    updated: readDateRange(params, "updated"),
  };
}

export function newPageFilterParams({
  type,
  status,
  updated,
}: NewPageFilters): UrlParams {
  return {
    type,
    status,
    updatedFrom: updated?.from ?? null,
    updatedTo: updated?.to ?? null,
  };
}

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
