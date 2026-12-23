import { readDateRange, type UrlParams } from "@/utils/url-params";

import type { ColumnId, Task } from "../types/task";

/** Both ends `yyyy-MM-dd`, inclusive. */
export type TaskDateRange = { from: string; to: string };

/**
 * Filters of the task views. Inside one list filter the picks are alternatives (any of them); the
 * filters together all have to match. An empty list or `null` means "no filter".
 */
export type TaskFilters = {
  query: string;
  /** Project id; the board always shows one project. */
  project: string;
  milestones: string[];
  scopes: string[];
  features: string[];
  /** Person in charge names. */
  people: string[];
  statuses: string[];
  tags: string[];
  /** Tasks whose start–due period overlaps this range. */
  period: TaskDateRange | null;
};

export const NO_TASK_FILTERS: Omit<TaskFilters, "project"> = {
  query: "",
  milestones: [],
  scopes: [],
  features: [],
  people: [],
  statuses: [],
  tags: [],
  period: null,
};

/** Status preselected when the Board detail opens. */
export const DEFAULT_TASK_STATUS_FILTER: ColumnId = "in-progress";

/** Value of the "Unassigned" choice in the Person in Charge filter. */
export const UNASSIGNED_PERSON = "__unassigned__";

type TaskFilterState = Omit<TaskFilters, "project">;
export type TaskFilterList = {
  [K in keyof TaskFilterState]: TaskFilterState[K] extends string[] ? K : never;
}[keyof TaskFilterState];

/** Filters from the address; only values in `options` count. Without `status` the default applies. */
export function readTaskFilters(
  params: URLSearchParams,
  options: Record<TaskFilterList, readonly { value: string }[]>,
): TaskFilterState {
  const pick = (list: TaskFilterList, name: string) =>
    options[list]
      .map((option) => option.value)
      .filter((value) => params.getAll(name).includes(value));
  return {
    query: params.get("search") ?? "",
    milestones: pick("milestones", "milestone"),
    scopes: pick("scopes", "scope"),
    features: pick("features", "feature"),
    people: pick("people", "person"),
    statuses: params.has("status")
      ? pick("statuses", "status")
      : [DEFAULT_TASK_STATUS_FILTER],
    tags: pick("tags", "tag"),
    period: readDateRange(params, "period"),
  };
}

export function taskFilterParams(filters: TaskFilterState): UrlParams {
  const isDefaultStatus =
    filters.statuses.length === 1 &&
    filters.statuses[0] === DEFAULT_TASK_STATUS_FILTER;
  return {
    search: filters.query || null,
    milestone: filters.milestones,
    scope: filters.scopes,
    feature: filters.features,
    person: filters.people,
    // An empty `status=` says that the default status was cleared.
    status: isDefaultStatus
      ? null
      : filters.statuses.length > 0
        ? filters.statuses
        : "",
    tag: filters.tags,
    periodFrom: filters.period?.from ?? null,
    periodTo: filters.period?.to ?? null,
  };
}

/** Number of filters in use besides the search box and the project. */
export function activeFilterCount(filters: TaskFilters) {
  return (
    [
      filters.milestones,
      filters.scopes,
      filters.features,
      filters.people,
      filters.statuses,
      filters.tags,
    ].filter((list) => list.length > 0).length + (filters.period ? 1 : 0)
  );
}

/** Whether the period `start`–`due` of a task touches `range`; a task without dates never matches. */
export function overlapsPeriod(
  task: Pick<Task, "startDate" | "dueDate">,
  range: TaskDateRange,
) {
  const start = task.startDate || task.dueDate;
  const due = task.dueDate || task.startDate;
  if (!start || !due) return false;
  return start <= range.to && due >= range.from;
}

/** One predicate for every view, so the table, board, and Gantt always show the same tasks. */
export function matchesTaskFilters(
  task: Task,
  columnId: ColumnId,
  filters: TaskFilters,
  projectName: string,
) {
  const search = filters.query.trim().toLocaleLowerCase();
  return (
    task.projectId === filters.project &&
    (filters.milestones.length === 0 ||
      filters.milestones.includes(task.milestone)) &&
    (filters.scopes.length === 0 || filters.scopes.includes(task.scope)) &&
    (filters.features.length === 0 ||
      filters.features.includes(task.feature)) &&
    (filters.people.length === 0 ||
      filters.people.includes(task.personInCharge || UNASSIGNED_PERSON)) &&
    (filters.statuses.length === 0 || filters.statuses.includes(columnId)) &&
    (filters.tags.length === 0 ||
      task.tags.some((tag) => filters.tags.includes(tag))) &&
    (!filters.period || overlapsPeriod(task, filters.period)) &&
    [
      task.title,
      task.note,
      task.feature,
      task.milestone,
      task.personInCharge,
      projectName,
      ...task.tags,
    ].some((value) => value.toLocaleLowerCase().includes(search))
  );
}
