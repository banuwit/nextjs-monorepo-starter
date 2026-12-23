import { parseClipboardText } from "@/components/data-grid/data-grid-sheet-range";
import { createId } from "@/utils/create-id";
import { parseFlexibleDate } from "@/utils/flexible-date";

import type { ColumnId, Task, TaskScope } from "../types/task";
import {
  getMemberOptions,
  getProjectName,
  scopeOptions,
  statusOptions,
  type SelectOption,
} from "./task-options";
import {
  splitTags,
  TAG_SEPARATOR,
  getTaskEditErrors,
  getTaskFieldValue,
  updateTaskDraft,
  type EditableTaskField,
  type TaskDraft,
} from "./task-table";
import { DUE_WITHOUT_START } from "../schemas/task-edit.schema";

/** Columns of the task sheet, in the order they are shown, copied, and pasted. */
export type SheetField = Exclude<EditableTaskField, "projectId">;

export type SheetFieldConfig = {
  field: SheetField;
  title: string;
  /** `multi`: several values of a list, written as one text separated by commas. */
  kind: "text" | "select" | "date" | "multi";
  /** Column width in px (the table layout is fixed, like a spreadsheet). */
  width: number;
};

export const sheetFields: SheetFieldConfig[] = [
  { field: "title", title: "Task", kind: "text", width: 320 },
  { field: "milestone", title: "Milestone", kind: "select", width: 150 },
  { field: "scope", title: "Scope", kind: "select", width: 150 },
  { field: "feature", title: "Feature", kind: "select", width: 180 },
  {
    field: "personInCharge",
    title: "Person in Charge",
    kind: "select",
    width: 200,
  },
  { field: "startDate", title: "Start Date", kind: "date", width: 130 },
  { field: "dueDate", title: "Due Date", kind: "date", width: 130 },
  { field: "columnId", title: "Status", kind: "select", width: 150 },
  { field: "tags", title: "Tags", kind: "multi", width: 220 },
  { field: "note", title: "Note", kind: "text", width: 260 },
];

/** Project-dependent options, including the ones created on this page. */
export type SheetReference = {
  getMilestoneOptions: (projectId: string) => SelectOption[];
  getFeatureOptions: (projectId: string) => SelectOption[];
  getTagOptions: (projectId: string) => SelectOption[];
};

/** Options of a select column for a task of `projectId`. */
export function getSheetOptions(
  projectId: string,
  field: SheetField,
  reference: SheetReference,
): SelectOption[] {
  switch (field) {
    case "milestone":
      return reference.getMilestoneOptions(projectId);
    case "feature":
      return reference.getFeatureOptions(projectId);
    case "tags":
      return reference.getTagOptions(projectId);
    case "personInCharge":
      return getMemberOptions(projectId);
    case "scope":
      return scopeOptions;
    case "columnId":
      return statusOptions;
    default:
      return [];
  }
}

/**
 * Text of a cell as it is copied: the label a person reads ("In progress", not
 * `in-progress`) and ISO dates, which Excel and Google Sheets read as dates.
 */
export function getSheetText(task: TaskDraft, field: SheetField): string {
  const value = getTaskFieldValue(task, field);
  if (field === "scope" || field === "columnId") {
    const options = field === "scope" ? scopeOptions : statusOptions;
    return options.find((option) => option.value === value)?.label ?? value;
  }
  return value;
}

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Turns typed or pasted text into the value stored for a field. Select columns
 * accept the label or the code without regard to case; dates accept the formats
 * spreadsheets use. Returns the reason when the text cannot be used.
 */
export function parseSheetValue(
  projectId: string,
  config: SheetFieldConfig,
  text: string,
  reference: SheetReference,
): { value: string } | { error: string } {
  const { field, title, kind } = config;
  if (kind === "text") return { value: text.trim() };
  if (kind === "multi") {
    // Optional: an empty cell has no tags. Every name must be a tag of the project.
    const options = getSheetOptions(projectId, field, reference);
    const values: string[] = [];
    for (const name of splitTags(text)) {
      const option = options.find(
        (item) => same(item.label, name) || same(item.value, name),
      );
      if (!option)
        return {
          error: `“${name}” is not a tag of ${getProjectName(projectId)}. Create it from the Tags cell first.`,
        };
      values.push(option.value);
    }
    return { value: values.join(TAG_SEPARATOR) };
  }
  if (kind === "date") {
    if (!text.trim()) return { value: "" };
    const date = parseFlexibleDate(text);
    return date
      ? { value: date }
      : {
          error: `“${text.trim()}” is not a date. Use a format like 2026-11-23 or 23/11/2026.`,
        };
  }
  if (!text.trim()) {
    // Person in charge is the one optional select.
    if (field === "personInCharge") return { value: "" };
    return { error: `${title} is required.` };
  }
  const options = getSheetOptions(projectId, field, reference);
  const option = options.find(
    (item) => same(item.label, text) || same(item.value, text),
  );
  if (option) return { value: option.value };
  if (field === "scope" || field === "columnId")
    return {
      error: `“${text.trim()}” is not a ${title.toLowerCase()}. Use: ${options.map((item) => item.label).join(", ")}.`,
    };
  return {
    error:
      field === "personInCharge"
        ? `${text.trim()} is not a member of ${getProjectName(projectId)}.`
        : `“${text.trim()}” is not a ${title.toLowerCase()} of ${getProjectName(projectId)}.`,
  };
}

/** One value written to a task, kept so the change can be undone and redone. */
export type SheetEntry = {
  id: string;
  field: SheetField;
  before: string;
  after: string;
};

const taskLabel = (task: TaskDraft) =>
  task.title ? `“${task.title}”` : "The task";

/**
 * Applies cell edits (typing, paste, fill, clear) to the task list. All of them are
 * written or none: the first text that cannot be used, or the first row that ends
 * up invalid, rejects the whole change with a message.
 */
export function applySheetEdits(
  tasks: TaskDraft[],
  edits: { id: string; field: SheetField; text: string }[],
  reference: SheetReference,
): { tasks: TaskDraft[]; entries: SheetEntry[] } | { error: string } {
  let next = tasks;
  const entries: SheetEntry[] = [];
  for (const edit of edits) {
    const task = next.find((item) => item.id === edit.id);
    const config = sheetFields.find((item) => item.field === edit.field);
    if (!task || !config) continue;
    const parsed = parseSheetValue(
      task.projectId,
      config,
      edit.text,
      reference,
    );
    if ("error" in parsed)
      return { error: `${taskLabel(task)}: ${parsed.error}` };
    const before = getTaskFieldValue(task, edit.field);
    if (parsed.value === before) continue;
    next = updateTaskDraft(next, edit.id, edit.field, parsed.value);
    entries.push({
      id: edit.id,
      field: edit.field,
      before,
      after: parsed.value,
    });
  }
  const touched = new Set(entries.map((entry) => entry.id));
  const errors = getTaskEditErrors(next.filter((task) => touched.has(task.id)));
  for (const task of next) {
    const message = Object.values(errors[task.id] ?? {})[0];
    if (message) return { error: `${taskLabel(task)}: ${message}` };
  }
  return { tasks: next, entries };
}

/** Writes one side of recorded entries back (undo: `before`, redo: `after`); tasks that are gone are skipped. */
export function restoreSheetEntries(
  tasks: TaskDraft[],
  entries: SheetEntry[],
  side: "before" | "after",
): TaskDraft[] {
  let next = tasks;
  for (const entry of side === "before" ? [...entries].reverse() : entries)
    next = updateTaskDraft(next, entry.id, entry.field, entry[side]);
  return next;
}

/**
 * A task being added in the table: a row whose cells start empty. It stays in the
 * browser, marked as a draft, until every required cell is filled; then it is saved.
 */
export type SheetDraft = {
  /** `draft-…`, so a draft is never mistaken for a saved or saving task. */
  id: string;
  projectId: string;
  values: Record<SheetField, string>;
};

/** Every column but Note, Tags, Person in Charge, and the dates must be filled before a draft is saved. */
export const requiredSheetFields: SheetField[] = sheetFields
  .map((config) => config.field)
  .filter(
    (field) =>
      !["note", "tags", "personInCharge", "startDate", "dueDate"].includes(
        field,
      ),
  );

export const isDraftId = (id: string) => id.startsWith("draft-");

const emptyValues = () =>
  Object.fromEntries(sheetFields.map(({ field }) => [field, ""])) as Record<
    SheetField,
    string
  >;

/** A new draft with only the given values; nothing is filled in on its own. */
export function newSheetDraft(
  projectId: string,
  values: Partial<Record<SheetField, string>>,
): SheetDraft {
  return {
    id: `draft-${createId()}`,
    projectId,
    values: { ...emptyValues(), ...values },
  };
}

/** The draft as a table row; empty cells stay empty. */
export function draftToRow(draft: SheetDraft): TaskDraft {
  const { values } = draft;
  return {
    id: draft.id,
    order: Number.MAX_SAFE_INTEGER,
    projectId: draft.projectId,
    scope: values.scope as TaskScope,
    feature: values.feature,
    milestone: values.milestone,
    title: values.title,
    personInCharge: values.personInCharge,
    startDate: values.startDate,
    dueDate: values.dueDate,
    note: values.note,
    checklists: [],
    tags: splitTags(values.tags),
    columnId: values.columnId as ColumnId,
    columnTitle: "",
  };
}

/** Required cells of a draft that are still empty, in column order. */
export function missingDraftFields(draft: SheetDraft): SheetField[] {
  return requiredSheetFields.filter((field) => !draft.values[field].trim());
}

const draftLabel = (values: Record<SheetField, string>) =>
  values.title.trim() ? `“${values.title.trim()}”` : "The new task";

/**
 * Writes typed or pasted texts into a draft. An empty text empties the cell; any other
 * text must be a valid value of its column, and the dates must stay in order.
 */
export function applyDraftEdits(
  draft: SheetDraft,
  edits: { field: SheetField; text: string }[],
  reference: SheetReference,
): { draft: SheetDraft } | { error: string } {
  const values = { ...draft.values };
  for (const { field, text } of edits) {
    const config = sheetFields.find((item) => item.field === field);
    if (!config) continue;
    if (!text.trim()) {
      values[field] = "";
      continue;
    }
    const parsed = parseSheetValue(draft.projectId, config, text, reference);
    if ("error" in parsed)
      return { error: `${draftLabel(values)}: ${parsed.error}` };
    values[field] = parsed.value;
  }
  if (values.dueDate && !values.startDate)
    return { error: `${draftLabel(values)}: ${DUE_WITHOUT_START}` };
  if (values.startDate && values.dueDate && values.dueDate < values.startDate)
    return {
      error: `${draftLabel(values)}: Due date cannot be before the start date.`,
    };
  return { draft: { ...draft, values } };
}

/** The task to save once a draft is complete; `undefined` while a required cell is empty. */
export function draftToTask(
  draft: SheetDraft,
): { task: Task; column: ColumnId } | undefined {
  if (missingDraftFields(draft).length) return undefined;
  const row = draftToRow(draft);
  if (getTaskEditErrors([row])[row.id]) return undefined;
  const { columnId, columnTitle: _columnTitle, ...task } = row;
  return {
    task: { ...task, id: `task-${createId()}`, order: 0 },
    column: columnId,
  };
}

/** Longest milestone, feature, or tag name allowed. */
const ITEM_NAME_MAX = { milestone: 100, feature: 100, tags: 50 };

/**
 * The names in the milestone, feature, or tags column that the project does not have yet,
 * each once in its first spelling and in paste order.
 */
function findNewItems(
  rows: string[][],
  field: keyof typeof ITEM_NAME_MAX,
  options: SelectOption[],
): { names: string[] } | { error: string } {
  const column = sheetFields.findIndex((config) => config.field === field);
  const noun = field === "tags" ? "tag" : field;
  const names: string[] = [];
  for (const [index, row] of rows.entries()) {
    const cell = row[column] ?? "";
    // Only the tags cell holds several names.
    for (const name of field === "tags" ? splitTags(cell) : [cell.trim()]) {
      if (
        !name ||
        options.some((o) => same(o.label, name) || same(o.value, name)) ||
        names.some((item) => same(item, name))
      )
        continue;
      if (name.length > ITEM_NAME_MAX[field])
        return {
          error: `Row ${index + 1}: a ${noun} name cannot be longer than ${ITEM_NAME_MAX[field]} characters.`,
        };
      names.push(name);
    }
  }
  return { names };
}

const withNewItems = (options: SelectOption[], names: string[]) => [
  ...options,
  ...names.map((name) => ({ value: name, label: name })),
];

/**
 * Rows pasted from Excel or Google Sheets into "New task": one draft per line, cells
 * in the table's column order starting at Task. A header row is skipped and empty
 * lines are ignored. Cells left empty stay empty; a cell that is not a valid value
 * rejects the whole paste. `base` holds the values of the group the rows go into.
 * A milestone, feature, or tag the project does not have is accepted
 * and returned in `newMilestones`/`newFeatures`/`newTags` for the caller to create; the
 * person in charge must always be a project member.
 */
export function createSheetDraftsFromText(
  projectId: string,
  text: string,
  base: Partial<Record<SheetField, string>>,
  reference: SheetReference,
):
  | {
      drafts: SheetDraft[];
      newMilestones: string[];
      newFeatures: string[];
      newTags: string[];
    }
  | { error: string } {
  if (!projectId) return { error: "Select a project first." };
  const matrix = parseClipboardText(text);
  if (!matrix)
    return { error: "The clipboard contains an unclosed quoted value." };
  const rows = matrix.filter((row) => row.some((cell) => cell.trim()));
  const isHeader =
    rows[0] !== undefined &&
    same(rows[0][0] ?? "", sheetFields[0]!.title) &&
    (rows[0].length === 1 || same(rows[0][1] ?? "", sheetFields[1]!.title));
  const body = isHeader ? rows.slice(1) : rows;
  if (!body.length) return { error: "Nothing to paste." };
  const milestoneOptions = reference.getMilestoneOptions(projectId);
  const milestones = findNewItems(body, "milestone", milestoneOptions);
  if ("error" in milestones) return milestones;
  const featureOptions = reference.getFeatureOptions(projectId);
  const features = findNewItems(body, "feature", featureOptions);
  if ("error" in features) return features;
  const tagOptions = reference.getTagOptions(projectId);
  const tags = findNewItems(body, "tags", tagOptions);
  if ("error" in tags) return tags;
  const pasteReference: SheetReference = {
    getMilestoneOptions: () => withNewItems(milestoneOptions, milestones.names),
    getFeatureOptions: () => withNewItems(featureOptions, features.names),
    getTagOptions: () => withNewItems(tagOptions, tags.names),
  };
  const drafts: SheetDraft[] = [];
  for (const [index, row] of body.entries()) {
    if (row.length > sheetFields.length)
      return {
        error: `Row ${index + 1} has ${row.length} cells; the table has ${sheetFields.length} columns.`,
      };
    const result = applyDraftEdits(
      newSheetDraft(projectId, base),
      row
        .map((cell, column) => ({
          field: sheetFields[column]!.field,
          text: cell,
        }))
        .filter(({ text }) => text.trim()),
      pasteReference,
    );
    if ("error" in result)
      return { error: `Row ${index + 1}: ${result.error}` };
    drafts.push(result.draft);
  }
  return {
    drafts,
    newMilestones: milestones.names,
    newFeatures: features.names,
    newTags: tags.names,
  };
}
