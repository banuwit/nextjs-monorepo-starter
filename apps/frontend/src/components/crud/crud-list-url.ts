import { oneOf, pageParam, readPage, type UrlParams } from "@/utils/url-params";

/** Keadaan daftar CRUD di alamat; nama parameternya sama dengan `DataGridServer`. */
export type CrudListState = {
  search: string;
  sort: { key: string; desc: boolean } | null;
  page: number;
  /** `null` = jumlah baris bawaan. */
  pageSize: number | null;
  view: "table" | "gallery";
};

export function readListState(
  params: URLSearchParams,
  options: {
    sortKeys: string[];
    gallery: boolean;
    pageSizes: Record<CrudListState["view"], number[]>;
  },
): CrudListState {
  const sortBy = oneOf(params.get("sortBy"), options.sortKeys);
  const view =
    options.gallery && params.get("view") === "gallery" ? "gallery" : "table";
  const pageSize = Number(params.get("pageSize"));
  return {
    search: params.get("search") ?? "",
    sort: sortBy
      ? { key: sortBy, desc: params.get("sortOrder") === "desc" }
      : null,
    page: readPage(params),
    pageSize: options.pageSizes[view].includes(pageSize) ? pageSize : null,
    view,
  };
}

export function listStateParams(state: CrudListState): UrlParams {
  return {
    search: state.search || null,
    sortBy: state.sort?.key ?? null,
    sortOrder: state.sort ? (state.sort.desc ? "desc" : "asc") : null,
    page: pageParam(state.page),
    pageSize: state.pageSize === null ? null : String(state.pageSize),
    view: state.view === "gallery" ? "gallery" : null,
  };
}
