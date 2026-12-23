"use client";

import { DialogBody, dialogFrame } from "@/components/dialog-body";
import { useState, type ReactNode } from "react";
import { CheckIcon, PlusIcon, Trash2Icon } from "lucide-react";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import {
  nextTagColor,
  TAG_COLORS,
  tagColorClasses,
  tagColorName,
} from "../utils/tag-colors";
import type { ProjectTag, TagColor } from "../types/task";
import { SortableRows } from "./sortable-rows";
import { useTaskReference } from "./task-reference";

/** Why a tag name cannot be used; `undefined` when it can. */
function nameError(name: string, others: string[]) {
  const value = name.trim();
  if (!value) return "Enter a tag name.";
  if (value.includes(",")) return "A tag cannot contain a comma.";
  if (value.length > 50) return "Keep the tag name to 50 characters.";
  if (others.some((other) => other.toLowerCase() === value.toLowerCase()))
    return `“${value}” is already a tag of this project.`;
  return undefined;
}

/** Swatch button that opens the Tailwind palette. */
function ColorPicker({
  color,
  label,
  onChange,
}: {
  color: TagColor;
  label: string;
  onChange: (color: TagColor) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`${label}: ${tagColorName(color)}`}
            title={tagColorName(color)}
          />
        }
      >
        <span
          aria-hidden="true"
          className={cn("size-3.5 rounded-full", tagColorClasses[color].dot)}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <div
          role="radiogroup"
          aria-label={label}
          className="grid grid-cols-6 gap-1.5"
        >
          {TAG_COLORS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === color}
              aria-label={tagColorName(option)}
              title={tagColorName(option)}
              className={cn(
                "flex size-7 items-center justify-center rounded-full outline-none ring-offset-2 ring-offset-popover focus-visible:ring-2 focus-visible:ring-ring",
                tagColorClasses[option].dot,
                option === color && "ring-2 ring-foreground",
              )}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option === color && (
                <CheckIcon className="size-3.5 text-white" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** One tag: color, name (saved on Enter or when leaving the box), and delete. */
function TagRow({
  projectId,
  tag,
  handle,
  others,
  onRenamed,
  onDelete,
}: {
  projectId: string;
  tag: ProjectTag;
  /** Grip to reorder the row. */
  handle: ReactNode;
  others: string[];
  onRenamed: (from: string, to: string) => void;
  onDelete: (tag: ProjectTag) => void;
}) {
  const reference = useTaskReference();
  const [name, setName] = useState(tag.label);
  const [saved, setSaved] = useState(tag.label);
  const [error, setError] = useState<string>();
  if (tag.label !== saved) {
    setSaved(tag.label);
    setName(tag.label);
  }

  function commitName() {
    const next = name.trim();
    if (next === tag.label) {
      setName(tag.label);
      setError(undefined);
      return;
    }
    const problem = nameError(next, others);
    if (problem) {
      setError(problem);
      return;
    }
    setError(undefined);
    reference.updateTag(projectId, tag.value, { label: next });
    onRenamed(tag.label, next);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {handle}
        <ColorPicker
          color={tag.color}
          label={`Color of ${tag.label}`}
          onChange={(color) =>
            reference.updateTag(projectId, tag.value, { color })
          }
        />
        <Input
          aria-label={`Name of ${tag.label}`}
          aria-invalid={error ? true : undefined}
          value={name}
          maxLength={50}
          className="h-8 flex-1"
          onChange={(event) => {
            setName(event.target.value);
            setError(undefined);
          }}
          onBlur={() => commitName()}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              commitName();
            } else if (event.key === "Escape" && name !== tag.label) {
              // Escape reverts the name first; a second Escape closes the dialog.
              event.preventDefault();
              event.stopPropagation();
              setName(tag.label);
              setError(undefined);
            }
          }}
        />
        <Button
          type="button"
          variant="destructive"
          size="icon-sm"
          aria-label={`Delete ${tag.label}`}
          onClick={() => onDelete(tag)}
        >
          <Trash2Icon />
        </Button>
      </div>
      {error && <p className="ps-16 text-xs text-destructive">{error}</p>}
    </div>
  );
}

/**
 * Editor of a project's tags: rename, recolor (Tailwind palette), delete, and add. Every change
 * is saved at once and applies to every task that uses the tag.
 */
export function TaskTagsEditor({
  projectId,
  onOpenChange,
  onRenamed,
  onDeleted,
}: {
  /** Project whose tags are edited; `null` keeps the dialog closed. */
  projectId: string | null;
  onOpenChange: (open: boolean) => void;
  onRenamed: (projectId: string, from: string, to: string) => void;
  onDeleted: (projectId: string, name: string) => void;
}) {
  const reference = useTaskReference();
  const tags = projectId ? reference.getProjectTags(projectId) : [];
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<TagColor | null>(null);
  const [newError, setNewError] = useState<string>();
  const [deleting, setDeleting] = useState<ProjectTag | null>(null);
  const color = newColor ?? nextTagColor(tags.length);

  function add() {
    if (!projectId) return;
    const problem = nameError(
      newName,
      tags.map((tag) => tag.label),
    );
    if (problem) {
      setNewError(problem);
      return;
    }
    reference.addTag(projectId, newName.trim(), color);
    setNewName("");
    setNewColor(null);
    setNewError(undefined);
  }

  return (
    <>
      <Dialog open={projectId !== null} onOpenChange={onOpenChange}>
        <DialogContent className={`${dialogFrame} sm:max-w-lg`}>
          <DialogHeader>
            <DialogTitle>Edit tags</DialogTitle>
          </DialogHeader>
          {projectId && (
            <DialogBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-1 px-1">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-6 shrink-0" />
                  <ColorPicker
                    color={color}
                    label="Color of the new tag"
                    onChange={setNewColor}
                  />
                  <Input
                    aria-label="New tag"
                    aria-invalid={newError ? true : undefined}
                    placeholder="New tag"
                    value={newName}
                    maxLength={50}
                    className="h-8 flex-1"
                    onChange={(event) => {
                      setNewName(event.target.value);
                      setNewError(undefined);
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        add();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Add tag"
                    title="Add"
                    disabled={!newName.trim()}
                    onClick={() => add()}
                  >
                    <PlusIcon />
                  </Button>
                </div>
                {newError && (
                  <p className="ps-16 text-xs text-destructive">{newError}</p>
                )}
              </div>
              {tags.length ? (
                <SortableRows
                  items={tags}
                  className="max-h-[min(24rem,55vh)]"
                  onReorder={(ids) =>
                    reference.reorderList("tag", projectId, ids)
                  }
                >
                  {(tag, handle) => (
                    <TagRow
                      projectId={projectId}
                      tag={tag}
                      handle={handle}
                      others={tags
                        .filter((item) => item.value !== tag.value)
                        .map((item) => item.label)}
                      onRenamed={(from, to) => onRenamed(projectId, from, to)}
                      onDelete={setDeleting}
                    />
                  )}
                </SortableRows>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This project has no tags yet.
                </p>
              )}
            </DialogBody>
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete tag “{deleting?.label}”?</AlertDialogTitle>
            <AlertDialogDescription>
              It is removed from every task that uses it. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const tag = deleting;
                setDeleting(null);
                if (!tag || !projectId) return;
                reference.deleteItem("tag", projectId, tag.value);
                onDeleted(projectId, tag.label);
                toast.add({ title: `Tag “${tag.label}” deleted` });
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
