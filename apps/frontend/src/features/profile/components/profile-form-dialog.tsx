"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";

import { useConfirmClose } from "@/components/discard-changes-dialog";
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
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";

type Errors = Record<string, string | undefined>;

type ProfileFormDialogProps<T> = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  schema: z.ZodType<T>;
  onSave: (values: T) => void;
  /** Fields whose `name` matches the schema keys. */
  children: (errors: Errors) => ReactNode;
};

export function ProfileFormDialog<T>({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  schema,
  onSave,
  children,
}: ProfileFormDialogProps<T>) {
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  useUnsavedChanges(dirty);

  function close() {
    setDirty(false);
    setErrors({});
    onOpenChange(false);
  }
  const { requestClose, confirmDialog } = useConfirmClose(close, dirty);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues)
        next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      Array.from(form.elements)
        .find(
          (element): element is HTMLInputElement =>
            "name" in element && Boolean(next[String(element.name)]),
        )
        ?.focus();
      return;
    }
    onSave(result.data);
    close();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit}
          onChange={() => setDirty(true)}
          className="flex flex-col gap-4"
        >
          <FieldGroup>{children(errors)}</FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={requestClose}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
        {confirmDialog}
      </DialogContent>
    </Dialog>
  );
}

/** Label, control, and error; spread the given props on the control. */
export function ProfileFormField({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error: string | undefined;
  children: (control: {
    id: string;
    name: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = `profile-${name}`;
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children({
        id,
        name,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
