import { oneOf, pageParam, readPage, type UrlParams } from "@/utils/url-params";

import { projectPriorities, projectStatuses } from "./project";

export const projectViews = ["table", "card", "calendar", "gantt"] as const;

export type ProjectList = {
  query: string;
  /** "all" = tanpa filter. */
  status: string;
  priority: string;
  overdueOnly: boolean;
  /** Mulai dari 0; di alamat mulai dari 1. */
  page: number;
  view: (typeof projectViews)[number];
};

export const emptyProjectList: ProjectList = {
  query: "",
  status: "all",
  priority: "all",
  overdueOnly: false,
  page: 0,
  view: "table",
};

/** Keadaan daftar dari alamat halaman; nilai yang tidak dikenal diabaikan. */
export function readProjectList(params: URLSearchParams): ProjectList {
  return {
    query: params.get("search") ?? "",
    status: oneOf(params.get("status"), Object.keys(projectStatuses)) ?? "all",
    priority:
      oneOf(params.get("priority"), Object.keys(projectPriorities)) ?? "all",
    overdueOnly: params.get("overdue") === "true",
    page: readPage(params) - 1,
    view: oneOf(params.get("view"), projectViews) ?? "table",
  };
}

export function projectListParams(list: ProjectList): UrlParams {
  return {
    search: list.query || null,
    status: list.status === "all" ? null : list.status,
    priority: list.priority === "all" ? null : list.priority,
    overdue: list.overdueOnly ? "true" : null,
    page: pageParam(list.page + 1),
    view: list.view === "table" ? null : list.view,
  };
}
