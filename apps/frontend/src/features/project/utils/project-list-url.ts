import { oneOf, pageParam, readPage, type UrlParams } from "@/utils/url-params";

import {
  projectPriorities,
  projectSortKeys,
  projectStatuses,
  type ProjectSort,
} from "./project";

export const projectViews = ["table", "card", "calendar", "gantt"] as const;

export type ProjectList = {
  query: string;
  /** "all" = tanpa filter. */
  status: string;
  priority: string;
  /** Teks bebas dari data; halaman mengabaikan nama yang tidak dipakai project mana pun. */
  owner: string | null;
  client: string | null;
  overdueOnly: boolean;
  sort: ProjectSort | null;
  /** Mulai dari 0; di alamat mulai dari 1. */
  page: number;
  view: (typeof projectViews)[number];
};

export const emptyProjectList: ProjectList = {
  query: "",
  status: "all",
  priority: "all",
  owner: null,
  client: null,
  overdueOnly: false,
  sort: null,
  page: 0,
  view: "table",
};

/** Keadaan daftar dari alamat halaman; nilai yang tidak dikenal diabaikan. */
export function readProjectList(params: URLSearchParams): ProjectList {
  const sortBy = oneOf(params.get("sortBy"), projectSortKeys);
  return {
    query: params.get("search") ?? "",
    status: oneOf(params.get("status"), Object.keys(projectStatuses)) ?? "all",
    priority:
      oneOf(params.get("priority"), Object.keys(projectPriorities)) ?? "all",
    owner: params.get("owner") || null,
    client: params.get("client") || null,
    overdueOnly: params.get("overdue") === "true",
    sort: sortBy
      ? { key: sortBy, desc: params.get("sortOrder") === "desc" }
      : null,
    page: readPage(params) - 1,
    view: oneOf(params.get("view"), projectViews) ?? "table",
  };
}

export function projectListParams(list: ProjectList): UrlParams {
  return {
    search: list.query || null,
    status: list.status === "all" ? null : list.status,
    priority: list.priority === "all" ? null : list.priority,
    owner: list.owner,
    client: list.client,
    overdue: list.overdueOnly ? "true" : null,
    sortBy: list.sort?.key ?? null,
    sortOrder: list.sort ? (list.sort.desc ? "desc" : "asc") : null,
    page: pageParam(list.page + 1),
    view: list.view === "table" ? null : list.view,
  };
}
