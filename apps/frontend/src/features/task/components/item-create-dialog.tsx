"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import type { ProjectItemKind } from "../types/task";
import {
  getFeatureOptions,
  getMilestoneOptions,
  getProjectName,
} from "../utils/task-options";
import { useTaskReference } from "./task-reference";

/** A milestone or feature to create; `query` is the text that was searched for. */
export type NewItem = { kind: ProjectItemKind; query: string };

/** Creates a milestone or feature for one project, then hands its name to `onCreated`. */
export function ItemCreateDialog({
  item,
  projectId,
  onClose,
  onCreated,
}: {
  /** `null` keeps the dialog closed. */
  item: NewItem | null;
  projectId: string;
  onClose: () => void;
  onCreated: (kind: ProjectItemKind, name: string) => void;
}) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        {item && (
          <ItemForm
            item={item}
            projectId={projectId}
            onCancel={onClose}
            onCreated={(name) => {
              onCreated(item.kind, name);
              onClose();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ItemForm({
  item: { kind, query },
  projectId,
  onCancel,
  onCreated,
}: {
  item: NewItem;
  projectId: string;
  onCancel: () => void;
  onCreated: (name: string) => void;
}) {
  const reference = useTaskReference();
  const [value, setValue] = useState(query);
  const [error, setError] = useState<string>();
  const title = kind === "feature" ? "Feature" : "Milestone";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = value.trim();
    if (!name) return setError(`${title} name is required.`);
    const existing =
      kind === "feature"
        ? getFeatureOptions(projectId)
        : getMilestoneOptions(projectId);
    if (
      existing.some((item) => item.value.toLowerCase() === name.toLowerCase())
    )
      return setError(`This project already has that ${kind}.`);
    reference.addItem(kind, projectId, name);
    onCreated(name);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Create {kind}</DialogTitle>
        <DialogDescription>
          Add a {kind} to {getProjectName(projectId)}. Only this project&apos;s
          tasks can pick it.
        </DialogDescription>
      </DialogHeader>
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="item-name">{title} name</FieldLabel>
        <Input
          id="item-name"
          value={value}
          maxLength={100}
          autoFocus
          aria-invalid={!!error}
          onChange={(event) => {
            setValue(event.target.value);
            setError(undefined);
          }}
        />
        <FieldError>{error}</FieldError>
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Create {kind}</Button>
      </DialogFooter>
    </form>
  );
}
