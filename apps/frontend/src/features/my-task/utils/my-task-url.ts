import { oneOf, type UrlParams } from "@/utils/url-params";

import type { MyTaskGroup } from "../types/my-task";
import { groupOptions, type MyTaskFilters, statusIds } from "./my-task";

export const myTaskViews = ["table", "calendar"] as const;

export type MyTaskListState = MyTaskFilters & {
  view: (typeof myTaskViews)[number];
  groupBy: MyTaskGroup;
};

/** Filters and view from the address: `?search=&project=&status=&status=&view=&groupBy=`. */
export function readMyTaskList(
  params: URLSearchParams,
  projectIds: readonly string[],
): MyTaskListState {
  const statuses = params.getAll("status");
  return {
    query: params.get("search") ?? "",
    projectId: oneOf(params.get("project"), projectIds),
    statuses: statusIds.filter((status) => statuses.includes(status)),
    view: oneOf(params.get("view"), myTaskViews) ?? "table",
    groupBy:
      oneOf(
        params.get("groupBy"),
        groupOptions.map(({ value }) => value),
      ) ?? "status",
  };
}

export function myTaskListParams(state: MyTaskListState): UrlParams {
  return {
    search: state.query.trim() || null,
    project: state.projectId,
    status: state.statuses,
    view: state.view === "table" ? null : state.view,
    groupBy: state.groupBy === "status" ? null : state.groupBy,
  };
}
