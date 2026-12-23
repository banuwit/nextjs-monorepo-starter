"use client";

import { DialogBody, dialogFrame } from "@/components/dialog-body";
import { createContext, useContext, useState, type ReactNode } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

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
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { SortableRows } from "./sortable-rows";
import { useTaskReference } from "./task-reference";
import type { ProjectItem, ProjectItemKind } from "../types/task";

const labels: Record<ProjectItemKind, { one: string; many: string }> = {
  feature: { one: "feature", many: "features" },
  milestone: { one: "milestone", many: "milestones" },
};

/** Opens the editor of a project's features or milestones; provided by the Task page. */
export const ItemEditorContext = createContext<
  ((kind: ProjectItemKind, projectId: string) => void) | null
>(null);

/** "Edit milestones" / "Edit features" button that opens the editor of the project. */
export function EditItemsButton({
  kind,
  projectId,
  className,
  fullWidth,
}: {
  kind: ProjectItemKind;
  projectId: string;
  className?: string;
  /** A row under a list: left aligned, as wide as the list. */
  fullWidth?: boolean;
}) {
  const openEditor = useContext(ItemEditorContext);
  if (!openEditor || !projectId) return null;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn(
        "text-muted-foreground",
        fullWidth && "w-full justify-start",
        className,
      )}
      onClick={() => openEditor(kind, projectId)}
    >
      <PencilIcon data-icon="inline-start" />
      Edit {labels[kind].many}
    </Button>
  );
}

/** Why a name cannot be used; `undefined` when it can. */
function nameError(name: string, others: string[]) {
  const value = name.trim();
  if (!value) return "Enter a name.";
  if (value.length > 100) return "Keep the name to 100 characters.";
  if (others.some((other) => other.toLowerCase() === value.toLowerCase()))
    return `“${value}” already exists in this project.`;
  return undefined;
}

/** One item: name (saved on Enter or when leaving the box) and delete. */
function ItemRow({
  kind,
  projectId,
  item,
  handle,
  others,
  onRenamed,
  onDelete,
}: {
  kind: ProjectItemKind;
  projectId: string;
  item: ProjectItem;
  /** Grip to reorder the row. */
  handle: ReactNode;
  others: string[];
  onRenamed: (from: string, to: string) => void;
  onDelete: (item: ProjectItem) => void;
}) {
  const reference = useTaskReference();
  const [name, setName] = useState(item.label);
  const [saved, setSaved] = useState(item.label);
  const [error, setError] = useState<string>();
  if (item.label !== saved) {
    setSaved(item.label);
    setName(item.label);
  }

  function commitName() {
    const next = name.trim();
    if (next === item.label) {
      setName(item.label);
      setError(undefined);
      return;
    }
    const problem = nameError(next, others);
    if (problem) {
      setError(problem);
      return;
    }
    setError(undefined);
    reference.renameItem(kind, projectId, item.value, next);
    onRenamed(item.label, next);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {handle}
        <Input
          aria-label={`Name of ${item.label}`}
          aria-invalid={error ? true : undefined}
          value={name}
          maxLength={100}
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
            } else if (event.key === "Escape" && name !== item.label) {
              // Escape reverts the name first; a second Escape closes the dialog.
              event.preventDefault();
              event.stopPropagation();
              setName(item.label);
              setError(undefined);
            }
          }}
        />
        <Button
          type="button"
          variant="destructive"
          size="icon-sm"
          aria-label={`Delete ${item.label}`}
          onClick={() => onDelete(item)}
        >
          <Trash2Icon />
        </Button>
      </div>
      {error && <p className="ps-8 text-xs text-destructive">{error}</p>}
    </div>
  );
}

/**
 * Editor of a project's features or milestones: rename, delete, and add. Every change is saved at
 * once; a rename applies to every task that uses the item. An item a task still uses cannot be
 * deleted.
 */
export function TaskItemsEditor({
  target,
  onOpenChange,
  onRenamed,
  countTasks,
}: {
  /** What to edit; `null` keeps the dialog closed. */
  target: { kind: ProjectItemKind; projectId: string } | null;
  onOpenChange: (open: boolean) => void;
  onRenamed: (
    kind: ProjectItemKind,
    projectId: string,
    from: string,
    to: string,
  ) => void;
  /** How many tasks of the project use the item. */
  countTasks: (
    kind: ProjectItemKind,
    projectId: string,
    name: string,
  ) => number;
}) {
  const reference = useTaskReference();
  const kind = target?.kind ?? "milestone";
  const projectId = target?.projectId ?? "";
  const items = target ? reference.getProjectItems(kind, projectId) : [];
  const [newName, setNewName] = useState("");
  const [newError, setNewError] = useState<string>();
  const [deleting, setDeleting] = useState<ProjectItem | null>(null);

  function add() {
    if (!target) return;
    const problem = nameError(
      newName,
      items.map((item) => item.label),
    );
    if (problem) {
      setNewError(problem);
      return;
    }
    reference.addItem(kind, projectId, newName.trim());
    setNewName("");
    setNewError(undefined);
  }

  return (
    <>
      <Dialog open={target !== null} onOpenChange={onOpenChange}>
        <DialogContent className={`${dialogFrame} sm:max-w-md`}>
          <DialogHeader>
            <DialogTitle>Edit {labels[kind].many}</DialogTitle>
          </DialogHeader>
          {target && (
            <DialogBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-1 px-1">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-6 shrink-0" />
                  <Input
                    aria-label={`New ${labels[kind].one}`}
                    aria-invalid={newError ? true : undefined}
                    placeholder={`New ${labels[kind].one}`}
                    value={newName}
                    maxLength={100}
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
                    aria-label={`Add ${labels[kind].one}`}
                    title="Add"
                    disabled={!newName.trim()}
                    onClick={() => add()}
                  >
                    <PlusIcon />
                  </Button>
                </div>
                {newError && (
                  <p className="ps-8 text-xs text-destructive">{newError}</p>
                )}
              </div>
              {items.length ? (
                <SortableRows
                  items={items}
                  className="max-h-[min(24rem,55vh)]"
                  onReorder={(ids) =>
                    reference.reorderList(kind, projectId, ids)
                  }
                >
                  {(item, handle) => (
                    <ItemRow
                      kind={kind}
                      projectId={projectId}
                      item={item}
                      handle={handle}
                      others={items
                        .filter((other) => other.value !== item.value)
                        .map((other) => other.label)}
                      onRenamed={(from, to) =>
                        onRenamed(kind, projectId, from, to)
                      }
                      onDelete={setDeleting}
                    />
                  )}
                </SortableRows>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This project has no {labels[kind].many} yet.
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
            <AlertDialogTitle>
              Delete {labels[kind].one} “{deleting?.label}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. A {labels[kind].one} that a task still uses
              cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const item = deleting;
                setDeleting(null);
                if (!item || !target) return;
                const name = `${kind === "feature" ? "Feature" : "Milestone"} “${item.label}”`;
                const used = countTasks(kind, projectId, item.label);
                if (used) {
                  toast.add({
                    title: `${name} not deleted`,
                    description: `${used} ${used === 1 ? "task uses" : "tasks use"} it.`,
                    type: "error",
                  });
                  return;
                }
                reference.deleteItem(kind, projectId, item.value);
                toast.add({ title: `${name} deleted` });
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
