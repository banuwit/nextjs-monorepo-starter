"use client";

import { useState, type FormEvent } from "react";
import { useConfirmClose } from "@/components/discard-changes-dialog";

import { DialogBody, dialogFrame } from "@/components/dialog-body";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { FormCombobox } from "@/components/form/form-combobox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { createId } from "@/utils/create-id";
import { ItemCreateDialog, type NewItem } from "./item-create-dialog";
import { useTaskReference } from "./task-reference";
import { EditItemsButton } from "./task-items-editor";
import { TaskTagsPicker } from "./task-tags";
import type { ColumnId, Task, TaskScope } from "../types/task";
import {
  getMemberOptions,
  getProjectDefaults,
  getProjectName,
  scopeOptions,
  statusOptions,
} from "../utils/task-options";
import { DUE_WITHOUT_START } from "../schemas/task-edit.schema";

type Draft = {
  milestone: string;
  scope: string;
  feature: string;
  title: string;
  personInCharge: string;
  startDate: string;
  dueDate: string;
  status: string;
  note: string;
  /** Optional markers of the project. */
  tags: string[];
};

type Errors = Partial<Record<keyof Draft, string>>;

/** Values a new task starts with, e.g. the group of the board column it was added in. */
export type TaskInitialValues = Partial<
  Pick<Draft, "milestone" | "scope" | "feature" | "personInCharge">
>;

function createDraft(columnId: ColumnId, projectId: string): Draft {
  return {
    scope: "in-scope",
    ...getProjectDefaults(projectId),
    title: "",
    startDate: "",
    dueDate: "",
    status: columnId,
    note: "",
    tags: [],
  };
}

/** Required fields in reading order, with the id of their control. */
const fieldOrder: (keyof Draft)[] = [
  "milestone",
  "scope",
  "feature",
  "title",
  "personInCharge",
  "startDate",
  "dueDate",
];
const fieldIds: Partial<Record<keyof Draft, string>> = {
  milestone: "task-milestone",
  scope: "task-scope",
  feature: "task-feature",
  title: "task-title",
  personInCharge: "task-pic",
  startDate: "task-start",
  dueDate: "task-due",
};

function Required() {
  return (
    <span aria-hidden="true" className="text-destructive">
      *
    </span>
  );
}

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.milestone) errors.milestone = "Select a milestone of the project.";
  if (!draft.scope) errors.scope = "Select a scope.";
  if (!draft.feature) errors.feature = "Select a feature of the project.";
  if (!draft.title.trim()) errors.title = "Task is required.";
  if (draft.dueDate && !draft.startDate) errors.dueDate = DUE_WITHOUT_START;
  else if (draft.dueDate && draft.dueDate < draft.startDate)
    errors.dueDate = "Due date cannot be before the start date.";
  return errors;
}

export function TaskFormDialog({
  open,
  columnId,
  projectId,
  initial,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  columnId: ColumnId;
  projectId: string;
  /** Overrides the defaults of the new task. */
  initial?: TaskInitialValues;
  onOpenChange: (open: boolean) => void;
  onCreate: (task: Task, columnId: ColumnId) => void;
}) {
  const [dirty, setDirty] = useState(false);
  useUnsavedChanges(dirty);

  function close() {
    setDirty(false);
    onOpenChange(false);
  }
  const { requestClose, confirmDialog } = useConfirmClose(close, dirty);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && requestClose()}>
      <DialogContent className={`${dialogFrame} sm:max-w-2xl`}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Add task</DialogTitle>
          <DialogDescription>
            Plan a task for {getProjectName(projectId)}. Fields marked * are
            required.
          </DialogDescription>
        </DialogHeader>
        <TaskForm
          columnId={columnId}
          projectId={projectId}
          initial={initial}
          onDirty={() => setDirty(true)}
          onCancel={requestClose}
          onCreate={(task, target) => {
            onCreate(task, target);
            close();
          }}
        />
        {confirmDialog}
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({
  columnId,
  projectId,
  initial,
  onDirty,
  onCancel,
  onCreate,
}: {
  columnId: ColumnId;
  projectId: string;
  initial?: TaskInitialValues;
  /** Something was filled in or changed. */
  onDirty: () => void;
  onCancel: () => void;
  onCreate: (task: Task, columnId: ColumnId) => void;
}) {
  const { getFeatureOptions, getMilestoneOptions } = useTaskReference();
  const [draft, setDraft] = useState(() => {
    const base = createDraft(columnId, projectId);
    if (!initial) return base;
    // Feature, milestone, and person in charge only apply when they belong to the project.
    return {
      ...base,
      ...(initial.milestone &&
      getMilestoneOptions(projectId).some((o) => o.value === initial.milestone)
        ? { milestone: initial.milestone }
        : null),
      ...(initial.scope ? { scope: initial.scope } : null),
      ...(initial.feature &&
      getFeatureOptions(projectId).some((o) => o.value === initial.feature)
        ? { feature: initial.feature }
        : null),
      // "" is the Unassigned column of the grouped board.
      ...(initial.personInCharge === "" ||
      getMemberOptions(projectId).some(
        (o) => o.value === initial.personInCharge,
      )
        ? { personInCharge: initial.personInCharge }
        : null),
    };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [creating, setCreating] = useState<NewItem | null>(null);
  const featureOptions = getFeatureOptions(projectId);
  const milestoneOptions = getMilestoneOptions(projectId);
  const memberOptions = getMemberOptions(projectId);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    onDirty();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(draft);
    setErrors(found);
    const firstInvalid = fieldOrder.find((key) => found[key]);
    if (firstInvalid) {
      document.getElementById(fieldIds[firstInvalid] ?? "")?.focus();
      return;
    }
    onCreate(
      {
        id: `task-${createId()}`,
        // Placed last in the one manual order by `useTaskBoard.addTasks`.
        order: 0,
        projectId,
        milestone: draft.milestone,
        scope: draft.scope as TaskScope,
        feature: draft.feature,
        title: draft.title.trim(),
        personInCharge: draft.personInCharge,
        startDate: draft.startDate,
        dueDate: draft.dueDate,
        note: draft.note.trim(),
        checklists: [],
        tags: draft.tags,
      },
      draft.status as ColumnId,
    );
  }

  return (
    <>
      <form
        onSubmit={submit}
        noValidate
        className="flex min-h-0 flex-1 flex-col gap-4"
      >
        {/* Only the fields scroll; the dialog header and the footer stay in view. */}
        <DialogBody className="py-1">
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field data-invalid={!!errors.milestone}>
                <FieldLabel htmlFor="task-milestone">
                  Milestone <Required />
                </FieldLabel>
                <FormCombobox
                  id="task-milestone"
                  options={milestoneOptions}
                  value={draft.milestone}
                  placeholder="Select a milestone"
                  searchPlaceholder="Search milestone…"
                  onCreate={(query) =>
                    setCreating({ kind: "milestone", query })
                  }
                  createLabel={(query) => `Create milestone “${query}”`}
                  aria-invalid={!!errors.milestone}
                  onValueChange={(value) => set("milestone", value)}
                  footer={
                    <EditItemsButton
                      kind="milestone"
                      projectId={projectId}
                      fullWidth
                    />
                  }
                />
                <FieldError>{errors.milestone}</FieldError>
              </Field>
              <Field data-invalid={!!errors.scope}>
                <FieldLabel htmlFor="task-scope">
                  Scope <Required />
                </FieldLabel>
                <FormCombobox
                  id="task-scope"
                  searchPlaceholder="Search scope…"
                  options={scopeOptions}
                  value={draft.scope}
                  aria-invalid={!!errors.scope}
                  onValueChange={(value) => set("scope", value)}
                />
                <FieldError>{errors.scope}</FieldError>
              </Field>
              <Field data-invalid={!!errors.feature}>
                <FieldLabel htmlFor="task-feature">
                  Feature <Required />
                </FieldLabel>
                <FormCombobox
                  id="task-feature"
                  options={featureOptions}
                  value={draft.feature}
                  placeholder="Select a feature"
                  searchPlaceholder="Search feature…"
                  onCreate={(query) => setCreating({ kind: "feature", query })}
                  createLabel={(query) => `Create feature “${query}”`}
                  aria-invalid={!!errors.feature}
                  onValueChange={(value) => set("feature", value)}
                  footer={
                    <EditItemsButton
                      kind="feature"
                      projectId={projectId}
                      fullWidth
                    />
                  }
                />
                <FieldError>{errors.feature}</FieldError>
              </Field>
            </div>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="task-title">
                Task <Required />
              </FieldLabel>
              <Textarea
                id="task-title"
                rows={3}
                value={draft.title}
                maxLength={500}
                autoFocus
                aria-invalid={!!errors.title}
                onChange={(event) => set("title", event.target.value)}
              />
              <FieldError>{errors.title}</FieldError>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.personInCharge}>
                <FieldLabel htmlFor="task-pic">Person in charge</FieldLabel>
                <FormCombobox
                  id="task-pic"
                  clearable
                  searchPlaceholder="Search member…"
                  options={memberOptions}
                  value={draft.personInCharge}
                  placeholder={
                    memberOptions.length
                      ? "Select a member"
                      : "No project member"
                  }
                  disabled={memberOptions.length === 0}
                  aria-invalid={!!errors.personInCharge}
                  onValueChange={(value) => set("personInCharge", value ?? "")}
                />
                <FieldError>{errors.personInCharge}</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-status">Status</FieldLabel>
                <FormCombobox
                  id="task-status"
                  searchPlaceholder="Search status…"
                  options={statusOptions}
                  value={draft.status}
                  onValueChange={(value) => set("status", value)}
                />
              </Field>
              <Field data-invalid={!!errors.startDate}>
                <FieldLabel htmlFor="task-start">Start date</FieldLabel>
                <FormDatePicker
                  id="task-start"
                  clearable
                  value={draft.startDate}
                  fromYear={2025}
                  toYear={2030}
                  aria-invalid={!!errors.startDate}
                  onValueChange={(value) => set("startDate", value)}
                />
                <FieldError>{errors.startDate}</FieldError>
              </Field>
              <Field data-invalid={!!errors.dueDate}>
                <FieldLabel htmlFor="task-due">Due date</FieldLabel>
                <FormDatePicker
                  id="task-due"
                  clearable
                  disabled={!draft.startDate && !draft.dueDate}
                  value={draft.dueDate}
                  minDate={draft.startDate}
                  fromYear={2025}
                  toYear={2030}
                  aria-invalid={!!errors.dueDate}
                  onValueChange={(value) => set("dueDate", value)}
                />
                <FieldError>{errors.dueDate}</FieldError>
              </Field>
            </div>
            <Field>
              <FieldLabel>Tags</FieldLabel>
              <TaskTagsPicker
                projectId={projectId}
                value={draft.tags}
                className="w-full max-w-none"
                onChange={(tags) => set("tags", tags)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="task-note">Note</FieldLabel>
              <Textarea
                id="task-note"
                rows={3}
                maxLength={500}
                value={draft.note}
                onChange={(event) => set("note", event.target.value)}
              />
            </Field>
          </FieldGroup>
        </DialogBody>
        <DialogFooter className="shrink-0">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">Add task</Button>
        </DialogFooter>
      </form>
      <ItemCreateDialog
        item={creating}
        projectId={projectId}
        onClose={() => setCreating(null)}
        onCreated={set}
      />
    </>
  );
}
