"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FormCombobox } from "@/components/form/form-combobox";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

import { ItemCreateDialog, type NewItem } from "./item-create-dialog";
import { TaskChecklists } from "./task-checklists";
import { EditItemsButton } from "./task-items-editor";
import { TaskTagsPicker } from "./task-tags";
import { TaskChecklistProgress } from "./task-meta";
import { useTaskReference } from "./task-reference";
import type { ColumnId, Task, TaskScope } from "../types/task";
import {
  getMemberOptions,
  getProjectName,
  isTaskOverdue,
  scopeOptions,
  statusOptions,
} from "../utils/task-options";
import { DUE_WITHOUT_START } from "../schemas/task-edit.schema";

type DetailProps = {
  task: Task;
  columnId: ColumnId;
  onChange: (taskId: string, patch: Partial<Task>) => void;
  onStatusChange: (taskId: string, columnId: ColumnId) => void;
  onDelete: (taskId: string) => void;
};

/**
 * Side panel to read and edit one task. Every change is saved at once, like
 * the table: picks on select, and text when the field loses focus.
 */
export function TaskDetailSheet({
  task,
  columnId,
  onOpenChange,
  onChange,
  onStatusChange,
  onDelete,
}: {
  task: Task | null;
  columnId: ColumnId | null;
  onOpenChange: (open: boolean) => void;
  onChange: (taskId: string, patch: Partial<Task>) => void;
  onStatusChange: (taskId: string, columnId: ColumnId) => void;
  onDelete: (taskId: string) => void;
}) {
  return (
    <Sheet open={task !== null} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {task && columnId ? (
          <TaskDetail
            key={task.id}
            task={task}
            columnId={columnId}
            onChange={onChange}
            onStatusChange={onStatusChange}
            onDelete={(taskId) => {
              onOpenChange(false);
              onDelete(taskId);
            }}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function TaskDetail({
  task,
  columnId,
  onChange,
  onStatusChange,
  onDelete,
}: DetailProps) {
  const { getMilestoneOptions, getFeatureOptions } = useTaskReference();
  const featureOptions = getFeatureOptions(task.projectId);
  const milestoneOptions = getMilestoneOptions(task.projectId);
  const memberOptions = getMemberOptions(task.projectId);
  const [creating, setCreating] = useState<NewItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const overdue = isTaskOverdue(task.dueDate, columnId);

  function setDates(startDate: string, dueDate: string) {
    // Clearing the due date is always allowed.
    if (dueDate && !startDate) {
      toast.add({ title: "Not saved", description: DUE_WITHOUT_START });
      return;
    }
    if (startDate && dueDate && dueDate < startDate) {
      toast.add({
        title: "Not saved",
        description: "Due date cannot be before the start date.",
      });
      return;
    }
    onChange(task.id, { startDate, dueDate });
  }

  return (
    <>
      <SheetHeader className="border-b p-6 pr-12">
        <SheetTitle className="[overflow-wrap:anywhere]">
          {task.title}
        </SheetTitle>
        <SheetDescription>
          {getProjectName(task.projectId)} · {task.milestone || "No milestone"}
          {overdue ? (
            <span className="font-medium text-destructive"> · Overdue</span>
          ) : null}
        </SheetDescription>
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-6">
        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="detail-title">Task</FieldLabel>
            <TextField
              id="detail-title"
              rows={2}
              value={task.title}
              required
              onCommit={(title) => onChange(task.id, { title })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="detail-status">Status</FieldLabel>
              <FormCombobox
                id="detail-status"
                options={statusOptions}
                value={columnId}
                searchPlaceholder="Search status…"
                onValueChange={(value) => {
                  if (value && value !== columnId)
                    onStatusChange(task.id, value as ColumnId);
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="detail-scope">Scope</FieldLabel>
              <FormCombobox
                id="detail-scope"
                options={scopeOptions}
                value={task.scope}
                searchPlaceholder="Search scope…"
                onValueChange={(value) => {
                  if (value) onChange(task.id, { scope: value as TaskScope });
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="detail-milestone">Milestone</FieldLabel>
              <FormCombobox
                id="detail-milestone"
                options={milestoneOptions}
                value={task.milestone}
                placeholder="Select a milestone"
                searchPlaceholder="Search milestone…"
                onValueChange={(value) => {
                  if (value) onChange(task.id, { milestone: value });
                }}
                onCreate={(query) => setCreating({ kind: "milestone", query })}
                createLabel={(query) => `Create milestone “${query}”`}
                footer={
                  <EditItemsButton
                    kind="milestone"
                    projectId={task.projectId}
                    fullWidth
                  />
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="detail-feature">Feature</FieldLabel>
              <FormCombobox
                id="detail-feature"
                options={featureOptions}
                value={task.feature}
                searchPlaceholder="Search feature…"
                onValueChange={(value) => {
                  if (value) onChange(task.id, { feature: value });
                }}
                onCreate={(query) => setCreating({ kind: "feature", query })}
                createLabel={(query) => `Create feature “${query}”`}
                footer={
                  <EditItemsButton
                    kind="feature"
                    projectId={task.projectId}
                    fullWidth
                  />
                }
              />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="detail-pic">Person in charge</FieldLabel>
              <FormCombobox
                id="detail-pic"
                clearable
                options={memberOptions}
                value={task.personInCharge}
                placeholder={
                  memberOptions.length ? "Select a member" : "No project member"
                }
                disabled={memberOptions.length === 0}
                searchPlaceholder="Search member…"
                onValueChange={(value) =>
                  onChange(task.id, { personInCharge: value ?? "" })
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="detail-start">Start date</FieldLabel>
              <FormDatePicker
                id="detail-start"
                clearable
                value={task.startDate}
                fromYear={2025}
                toYear={2030}
                onValueChange={(value) => setDates(value, task.dueDate)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="detail-due">
                Due date
                {overdue ? (
                  <span className="font-normal text-destructive">
                    {" "}
                    (overdue)
                  </span>
                ) : null}
              </FieldLabel>
              <FormDatePicker
                id="detail-due"
                clearable
                disabled={!task.startDate && !task.dueDate}
                value={task.dueDate}
                minDate={task.startDate}
                fromYear={2025}
                toYear={2030}
                onValueChange={(value) => setDates(task.startDate, value)}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel>Tags</FieldLabel>
            <TaskTagsPicker
              projectId={task.projectId}
              value={task.tags}
              className="w-full max-w-none"
              placeholder="Add tags…"
              onChange={(tags) => onChange(task.id, { tags })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="detail-note">Note</FieldLabel>
            <TextField
              id="detail-note"
              rows={3}
              value={task.note}
              placeholder="Add a note…"
              onCommit={(note) => onChange(task.id, { note })}
            />
          </Field>
        </div>
        <section className="flex flex-col gap-3 border-t pt-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-medium text-sm">To-do list</h3>
            <TaskChecklistProgress checklists={task.checklists} />
          </div>
          <TaskChecklists
            checklists={task.checklists}
            onChange={(checklists) => onChange(task.id, { checklists })}
          />
        </section>
      </div>
      <div className="flex items-center justify-between gap-3 border-t bg-muted/30 p-4 sm:px-6">
        <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
          <Trash2Icon data-icon="inline-start" />
          Delete task
        </Button>
      </div>
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete task?</AlertDialogTitle>
            <AlertDialogDescription>
              Task “{task.title}” and its to-do list will be deleted. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => onDelete(task.id)}
            >
              Delete task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ItemCreateDialog
        item={creating}
        projectId={task.projectId}
        onClose={() => setCreating(null)}
        onCreated={(kind, name) => onChange(task.id, { [kind]: name })}
      />
    </>
  );
}

/**
 * Textarea that saves when focus leaves it. A required field left empty puts
 * the saved text back instead of saving nothing.
 */
function TextField({
  id,
  value,
  rows,
  placeholder,
  required = false,
  onCommit,
}: {
  id: string;
  value: string;
  rows: number;
  placeholder?: string;
  required?: boolean;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState(value);
  if (value !== saved) {
    setSaved(value);
    setDraft(value);
  }

  return (
    <Textarea
      id={id}
      rows={rows}
      maxLength={500}
      value={draft}
      placeholder={placeholder}
      aria-required={required || undefined}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        const next = draft.trim();
        if (next === value) return;
        if (required && !next) setDraft(value);
        else onCommit(next);
      }}
    />
  );
}
