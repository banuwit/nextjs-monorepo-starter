import { columns } from "./task-options";
import { taskEditSchema } from "../schemas/task-edit.schema";
import type { ColumnId, TaskScope } from "../types/task";
import type { BoardTask } from "../types/task-board";
import {
  getMemberOptions,
  getProjectDefaults,
  getProjectName,
  scopeOptions,
  statusOptions,
  type SelectOption,
} from "./task-options";

/** Table row while editing. */
export type TaskDraft = BoardTask;

export type EditableTaskField =
  | "projectId"
  | "milestone"
  | "scope"
  | "feature"
  | "title"
  | "personInCharge"
  | "startDate"
  | "dueDate"
  | "columnId"
  | "note"
  | "tags";

export type TaskEditErrors = Record<
  string,
  Partial<Record<EditableTaskField, string>>
>;

export const editableTaskFields: EditableTaskField[] = [
  "projectId",
  "milestone",
  "scope",
  "feature",
  "title",
  "personInCharge",
  "startDate",
  "dueDate",
  "columnId",
  "note",
  "tags",
];

/** Tags as one cell text, as they are copied and pasted: names separated by commas. */
export const TAG_SEPARATOR = ", ";

/** Tag names from a cell text: split on commas, trimmed, without empty or repeated names. */
export function splitTags(text: string): string[] {
  const names: string[] = [];
  for (const part of text.split(",")) {
    const name = part.trim();
    if (
      name &&
      !names.some((item) => item.toLowerCase() === name.toLowerCase())
    )
      names.push(name);
  }
  return names;
}

export function getTaskFieldValue(
  task: TaskDraft,
  field: EditableTaskField,
): string {
  return field === "tags" ? task.tags.join(TAG_SEPARATOR) : task[field];
}

export function updateTaskDraft(
  tasks: TaskDraft[],
  id: string,
  field: EditableTaskField,
  value: string,
): TaskDraft[] {
  return tasks.map((task) => {
    if (task.id !== id) return task;
    switch (field) {
      case "projectId":
        // Feature, milestone, and person in charge belong to a project, so they follow it.
        return { ...task, projectId: value, ...getProjectDefaults(value) };
      case "scope":
        return { ...task, scope: value as TaskScope };
      case "tags":
        return { ...task, tags: splitTags(value) };
      case "columnId": {
        const column = columns.find((item) => item.id === value);
        return column
          ? {
              ...task,
              columnId: column.id as ColumnId,
              columnTitle: column.title,
            }
          : task;
      }
      default:
        return { ...task, [field]: value };
    }
  });
}

export function getTaskEditErrors(tasks: TaskDraft[]): TaskEditErrors {
  const errors: TaskEditErrors = {};
  for (const task of tasks) {
    const result = taskEditSchema.safeParse(task);
    if (result.success) continue;
    const rowErrors: Partial<Record<EditableTaskField, string>> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as EditableTaskField;
      rowErrors[field] ??= issue.message;
    }
    errors[task.id] = rowErrors;
  }
  return errors;
}

export function isTaskDraftChanged(task: TaskDraft, saved?: TaskDraft) {
  return (
    !saved ||
    editableTaskFields.some(
      (field) =>
        getTaskFieldValue(task, field) !== getTaskFieldValue(saved, field),
    )
  );
}

export function getChangedTaskCount(drafts: TaskDraft[], saved: TaskDraft[]) {
  const savedById = new Map(saved.map((task) => [task.id, task]));
  return drafts.filter((task) =>
    isTaskDraftChanged(task, savedById.get(task.id)),
  ).length;
}

/** Error of one field if `value` were written to it, checked against the whole row. */
export function getTaskFieldError(
  task: TaskDraft,
  field: EditableTaskField,
  value: string,
) {
  const [candidate] = updateTaskDraft([task], task.id, field, value);
  return candidate
    ? getTaskEditErrors([candidate])[task.id]?.[field]
    : undefined;
}

/** Columns the table can be grouped by. */
export type GroupField =
  "milestone" | "scope" | "feature" | "personInCharge" | "columnId";

export const groupOptions: { value: GroupField; label: string }[] = [
  { value: "milestone", label: "Milestone" },
  { value: "scope", label: "Scope" },
  { value: "feature", label: "Feature" },
  { value: "personInCharge", label: "Person in Charge" },
  { value: "columnId", label: "Status" },
];

export function isGroupField(value: unknown): value is GroupField {
  return groupOptions.some((option) => option.value === value);
}

export function groupLabel(field: GroupField, key: string) {
  if (field === "scope")
    return (
      scopeOptions.find((option) => option.value === key)?.label ??
      (key || "None")
    );
  if (field === "columnId")
    return (
      statusOptions.find((option) => option.value === key)?.label ??
      (key || "None")
    );
  if (field === "personInCharge") return key || "Unassigned";
  return key || "None";
}

/** Order of two status groups (the workflow order). */
export function compareGroups(field: GroupField, a: string, b: string) {
  if (field === "columnId")
    return (
      columns.findIndex((column) => column.id === a) -
      columns.findIndex((column) => column.id === b)
    );
  return groupLabel(field, a).localeCompare(groupLabel(field, b), undefined, {
    numeric: true,
  });
}

/**
 * Groups shown as board columns, table sections, or Gantt sections. `tasks` must be in the one
 * manual order: the order of the tasks comes first and the groups follow it, so a group appears
 * where its first task is. Every option of a fixed list that no task uses yet comes after those
 * (so a task can still be dropped into an empty group), in the order of the list. Status is
 * the exception: its groups always keep the workflow order.
 */
export function getGroupKeys(
  field: GroupField,
  tasks: TaskDraft[],
  milestones: SelectOption[],
) {
  const fixed =
    field === "columnId"
      ? statusOptions
      : field === "scope"
        ? scopeOptions
        : field === "milestone"
          ? milestones
          : [];
  const used = tasks.map((task) => getTaskFieldValue(task, field));
  if (field === "columnId")
    return [...new Set([...fixed.map((option) => option.value), ...used])].sort(
      (a, b) => compareGroups(field, a, b),
    );
  return [...new Set([...used, ...fixed.map((option) => option.value)])];
}

/** Puts the tasks of each group together; groups and the tasks inside them keep the manual order. */
export function sortByGroup<T extends TaskDraft>(
  tasks: T[],
  field: GroupField,
) {
  const rank = new Map(
    getGroupKeys(field, tasks, []).map((key, index) => [key, index]),
  );
  return [...tasks].sort(
    (a, b) =>
      (rank.get(getTaskFieldValue(a, field)) ?? 0) -
      (rank.get(getTaskFieldValue(b, field)) ?? 0),
  );
}

/**
 * Why a task cannot take a group value, e.g. a feature or person in charge
 * from another project; `undefined` when it can.
 */
export function getGroupMoveError(
  task: TaskDraft,
  field: GroupField,
  value: string,
  featureOptions: SelectOption[],
  milestoneOptions: SelectOption[],
) {
  if (field === "milestone" && !milestoneOptions.some((o) => o.value === value))
    return `“${value}” is not a milestone of ${getProjectName(task.projectId)}.`;
  if (field === "feature" && !featureOptions.some((o) => o.value === value))
    return `“${value}” is not a feature of ${getProjectName(task.projectId)}.`;
  if (
    field === "personInCharge" &&
    value !== "" &&
    !getMemberOptions(task.projectId).some((o) => o.value === value)
  )
    return `${value} is not a member of ${getProjectName(task.projectId)}.`;
  return getTaskFieldError(task, field, value);
}
