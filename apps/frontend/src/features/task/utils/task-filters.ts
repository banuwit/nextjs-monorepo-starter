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
