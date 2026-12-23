import type { BadgeTone } from "@/components/status-badge";

import type {
  Column,
  ColumnId,
  ProjectItem,
  ProjectItemKind,
  ProjectTag,
  TagColor,
  TaskChecklist,
  TaskProject,
  TaskScope,
} from "../types/task";

export type SelectOption = {
  value: string;
  label: string;
  /** Second line in a picker, e.g. a member's role. */
  description?: string;
  /** Initials of a person option. */
  avatar?: { fallback: string };
};
export type ToneOption = SelectOption & { tone: BadgeTone };

export const statusTones: Record<ColumnId, BadgeTone> = {
  "not-started": "slate",
  "to-do": "blue",
  "in-progress": "violet",
  "in-review": "amber",
  done: "emerald",
  cancel: "rose",
};

export const scopeTones: Record<TaskScope, BadgeTone> = {
  "in-scope": "blue",
  "change-request": "violet",
  revision: "amber",
  issue: "rose",
};

/** Board columns, in workflow order. */
export const columns: readonly Column[] = [
  { id: "not-started", title: "Not started" },
  { id: "to-do", title: "To do" },
  { id: "in-progress", title: "In progress" },
  { id: "in-review", title: "In review" },
  { id: "done", title: "Done" },
  { id: "cancel", title: "Cancel" },
];
export const columnIds = columns.map((column) => column.id);

export const taskScopes: readonly { id: TaskScope; title: string }[] = [
  { id: "in-scope", title: "In scope" },
  { id: "change-request", title: "Change request" },
  { id: "revision", title: "Revision" },
  { id: "issue", title: "Issue" },
];

export const statusOptions: ToneOption[] = columns.map(({ id, title }) => ({
  value: id,
  label: title,
  tone: statusTones[id],
}));
export const scopeOptions: ToneOption[] = taskScopes.map(({ id, title }) => ({
  value: id,
  label: title,
  tone: scopeTones[id],
}));

/*
 * Projects of the open board with their lists. Module data, so the plain helpers below and in the
 * other utils can read it; `TaskReferenceProvider` re-renders the consumers when it changes.
 */
let projects: TaskProject[] = [];

/** Starts from a fresh copy, so edits of an earlier board never leak into the sample data. */
export function setTaskProjects(next: readonly TaskProject[]) {
  projects = structuredClone([...next]);
}

const projectOf = (projectId: string) =>
  projects.find((project) => project.value === projectId);

/** Options store names: they are unique inside a project. */
const nameOptions = (items: ProjectItem[] = []): SelectOption[] =>
  items.map(({ label }) => ({ value: label, label }));

export function getProjectName(projectId: string) {
  return projectOf(projectId)?.label ?? projectId;
}

export const getFeatureOptions = (projectId: string) =>
  nameOptions(projectOf(projectId)?.features);

export const getMilestoneOptions = (projectId: string) =>
  nameOptions(projectOf(projectId)?.milestones);

/** Tags of one project, with their color. */
export function getTagOptions(
  projectId: string,
): (SelectOption & { color: TagColor })[] {
  return getProjectTags(projectId).map(({ label, color }) => ({
    value: label,
    label,
    color,
  }));
}

/** Tag records of one project, for the tag editor. */
export function getProjectTags(projectId: string): ProjectTag[] {
  return projectOf(projectId)?.tags ?? [];
}

/** Color of a tag by name; `slate` for a name that is not (or no longer) a tag. */
export function tagColorOf(projectId: string, name: string): TagColor {
  return (
    getProjectTags(projectId).find((tag) => tag.label === name)?.color ??
    "slate"
  );
}

/** Members of one project, the people a task can be assigned to. */
export function getMemberOptions(projectId: string): SelectOption[] {
  return (projectOf(projectId)?.members ?? []).map(({ label, role }) => ({
    value: label,
    label,
    description: role,
    avatar: { fallback: initials(label) },
  }));
}

/** Feature, milestone, and person in charge to fall back on when a task changes project. */
export function getProjectDefaults(projectId: string) {
  return {
    feature: getFeatureOptions(projectId)[0]?.value ?? "",
    milestone: getMilestoneOptions(projectId)[0]?.value ?? "",
    personInCharge: getMemberOptions(projectId)[0]?.value ?? "",
  };
}

/** Feature or milestone records of one project, for the editor. */
export function getProjectItems(
  kind: ProjectItemKind,
  projectId: string,
): ProjectItem[] {
  const project = projectOf(projectId);
  return (kind === "feature" ? project?.features : project?.milestones) ?? [];
}

const listKeys = {
  feature: "features",
  milestone: "milestones",
  tag: "tags",
} as const;
export type ProjectListKind = keyof typeof listKeys;

/** Replaces one list of a project; `update` gets the current list. */
export function updateProjectList<K extends ProjectListKind>(
  kind: K,
  projectId: string,
  update: (
    items: TaskProject[(typeof listKeys)[K]],
  ) => TaskProject[(typeof listKeys)[K]],
) {
  const project = projectOf(projectId);
  if (project) project[listKeys[kind]] = update(project[listKeys[kind]]);
}

export function getChecklistProgress(checklists: TaskChecklist[]) {
  const items = checklists.flatMap((group) => group.items);
  const done = items.filter((item) => item.done).length;
  return { done, total: items.length };
}

/** Statuses in which a passed due date no longer matters. */
const closedStatuses: ColumnId[] = ["done", "cancel"];

/** True when the due date is before today and the task is still open. */
export function isTaskOverdue(dueDate: string, columnId: ColumnId) {
  if (closedStatuses.includes(columnId)) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return dueDate < today;
}

export function formatTaskDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year!, month! - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("") || "?"
  );
}
