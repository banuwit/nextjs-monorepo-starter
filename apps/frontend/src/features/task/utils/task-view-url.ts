import { oneOf, type UrlParams } from "@/utils/url-params";

import { type GroupField, isGroupField } from "./task-table";

/** The tabs above the card; the Task tab has its own Table / Board / Gantt switch inside the card. */
export const kanbanTabs = ["task", "calendar"] as const;
export const taskViews = ["table", "board", "gantt"] as const;

export type TaskViewState = {
  tab: (typeof kanbanTabs)[number];
  taskView: (typeof taskViews)[number];
  groupBy: GroupField;
};

/** What the board shows, from the address: `?view=board&groupBy=milestone` or `?view=calendar`. */
export function readTaskView(params: URLSearchParams): TaskViewState {
  const view = params.get("view");
  const groupBy = params.get("groupBy");
  return {
    tab: view === "calendar" ? "calendar" : "task",
    taskView: oneOf(view, taskViews) ?? "table",
    groupBy: isGroupField(groupBy) ? groupBy : "columnId",
  };
}

export function taskViewParams({
  tab,
  taskView,
  groupBy,
}: TaskViewState): UrlParams {
  const view = tab === "calendar" ? tab : taskView;
  return {
    view: view === "table" ? null : view,
    groupBy: groupBy === "columnId" ? null : groupBy,
  };
}
