"use client";

import { useState, type FormEvent } from "react";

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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { spendLimitSchema } from "../schemas/spend-limit.schema";

export type SpendLimit = {
  id: string;
  label: string;
  hint: string;
  value: number | null;
  required?: boolean;
};

type SpendLimitsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  limits: SpendLimit[];
  onSave: (values: Record<string, number | null>) => void;
};

/** Edits one or more monthly amounts: the workspace budget or the API key caps. */
export function SpendLimitsDialog({
  open,
  onOpenChange,
  title,
  description,
  limits,
  onSave,
}: SpendLimitsDialogProps) {
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useUnsavedChanges(dirty);

  function close() {
    setDirty(false);
    setErrors({});
    onOpenChange(false);
  }
  const { requestClose, confirmDialog } = useConfirmClose(close, dirty);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, number | null> = {};
    const nextErrors: Record<string, string> = {};
    for (const limit of limits) {
      const result = spendLimitSchema.safeParse(data.get(limit.id));
      if (!result.success)
        nextErrors[limit.id] =
          result.error.issues[0]?.message ?? "Invalid amount.";
      else if (result.data === null && limit.required)
        nextErrors[limit.id] = "Enter an amount.";
      else values[limit.id] = result.data;
    }
    const invalid = limits.find((limit) => nextErrors[limit.id]);
    if (invalid) {
      setErrors(nextErrors);
      document.getElementById(`limit-${invalid.id}`)?.focus();
      return;
    }
    onSave(values);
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
          <FieldGroup>
            {limits.map((limit) => {
              const inputId = `limit-${limit.id}`;
              const error = errors[limit.id];
              return (
                <Field key={limit.id} data-invalid={Boolean(error)}>
                  <FieldLabel htmlFor={inputId}>{limit.label}</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>$</InputGroupAddon>
                    <InputGroupInput
                      id={inputId}
                      name={limit.id}
                      inputMode="numeric"
                      autoComplete="off"
                      defaultValue={limit.value ?? ""}
                      placeholder={limit.required ? undefined : "No cap"}
                      aria-invalid={Boolean(error)}
                      aria-describedby={`${inputId}-hint${error ? ` ${inputId}-error` : ""}`}
                    />
                  </InputGroup>
                  <FieldDescription id={`${inputId}-hint`}>
                    {limit.hint}
                  </FieldDescription>
                  {error && (
                    <FieldError id={`${inputId}-error`}>{error}</FieldError>
                  )}
                </Field>
              );
            })}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={requestClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
        {confirmDialog}
      </DialogContent>
    </Dialog>
  );
}
