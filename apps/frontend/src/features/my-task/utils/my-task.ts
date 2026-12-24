import type { SelectOption } from "@/components/filter/types";
import type { BadgeTone } from "@/components/status-badge";

import type {
  MyTask,
  MyTaskGroup,
  MyTaskScope,
  MyTaskStatus,
} from "../types/my-task";

type Badge = { label: string; tone: BadgeTone };

/** In workflow order, which is also the order of the groups. */
export const taskStatuses: Record<MyTaskStatus, Badge> = {
  "not-started": { label: "Not started", tone: "slate" },
  "to-do": { label: "To do", tone: "blue" },
  "in-progress": { label: "In progress", tone: "violet" },
  "in-review": { label: "In review", tone: "amber" },
  done: { label: "Done", tone: "emerald" },
  cancel: { label: "Cancel", tone: "rose" },
};
export const statusIds = Object.keys(taskStatuses) as MyTaskStatus[];
export const statusOptions: SelectOption[] = statusIds.map((value) => ({
  value,
  ...taskStatuses[value],
}));

export const taskScopes: Record<MyTaskScope, Badge> = {
  "in-scope": { label: "In scope", tone: "blue" },
  "change-request": { label: "Change request", tone: "violet" },
  revision: { label: "Revision", tone: "amber" },
  issue: { label: "Issue", tone: "rose" },
};

export type MyTaskFilters = {
  query: string;
  projectId: string | null;
  statuses: string[];
};
export const noFilters: MyTaskFilters = {
  query: "",
  projectId: null,
  statuses: [],
};

export function filterMyTasks(tasks: MyTask[], filters: MyTaskFilters) {
  const text = filters.query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (!filters.projectId || task.projectId === filters.projectId) &&
      (!filters.statuses.length || filters.statuses.includes(task.status)) &&
      [task.title, task.projectName, task.milestone, task.feature].some(
        (value) => value.toLowerCase().includes(text),
      ),
  );
}

export const isClosed = (task: MyTask) =>
  task.status === "done" || task.status === "cancel";

/** `today` may be a full ISO timestamp; only its date counts. */
export const isOverdue = (task: MyTask, today: string) =>
  !isClosed(task) && !!task.dueDate && task.dueDate < today.slice(0, 10);

export const groupOptions: { value: MyTaskGroup; label: string }[] = [
  { value: "status", label: "Status" },
  { value: "project", label: "Project" },
  { value: "milestone", label: "Milestone" },
  { value: "feature", label: "Feature" },
  { value: "scope", label: "Scope" },
];

/** A milestone or feature belongs to one project: "Sprint 1" in two projects is two groups. */
export function groupOf(
  task: MyTask,
  group: MyTaskGroup,
): { key: string; label: string; tone?: BadgeTone; project?: string } {
  switch (group) {
    case "status":
      return { key: task.status, ...taskStatuses[task.status] };
    case "scope":
      return { key: task.scope, ...taskScopes[task.scope] };
    case "project":
      return { key: task.projectId, label: task.projectName };
    default:
      return {
        key: `${group}:${task.projectId}:${task[group]}`,
        label: task[group] || `No ${group}`,
        project: task.projectName,
      };
  }
}

const scopeIds = Object.keys(taskScopes) as MyTaskScope[];

function compareGroups(a: MyTask, b: MyTask, group: MyTaskGroup) {
  if (group === "status")
    return statusIds.indexOf(a.status) - statusIds.indexOf(b.status);
  if (group === "scope")
    return scopeIds.indexOf(a.scope) - scopeIds.indexOf(b.scope);
  const byProject = a.projectName.localeCompare(b.projectName, "en");
  if (group === "project") return byProject;
  return byProject || a[group].localeCompare(b[group], "en", { numeric: true });
}

/** Groups in order (workflow, or project then name), and the nearest due date first inside each. */
export function sortMyTasks(tasks: MyTask[], group: MyTaskGroup) {
  return [...tasks].sort(
    (a, b) =>
      compareGroups(a, b, group) ||
      (a.dueDate || "9999").localeCompare(b.dueDate || "9999"),
  );
}

export function checklistProgress(task: MyTask) {
  const items = task.checklists.flatMap((group) => group.items);
  return {
    done: items.filter((item) => item.done).length,
    total: items.length,
  };
}

export function toggleChecklistItem(task: MyTask, itemId: string): MyTask {
  return {
    ...task,
    checklists: task.checklists.map((group) => ({
      ...group,
      items: group.items.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item,
      ),
    })),
  };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "8 Oct 2026", or a dash without a date. */
export const formatDate = (date: string) =>
  date ? dateFormat.format(new Date(date)) : "—";
