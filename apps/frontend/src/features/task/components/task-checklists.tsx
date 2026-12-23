"use client";

import { useState } from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";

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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { createId } from "@/utils/create-id";

import type { TaskChecklist } from "../types/task";

function newId(prefix: string) {
  return `${prefix}-${createId()}`;
}

/**
 * Editor for the to-do groups of one task: add, rename, and remove groups, and
 * add, check, rename, and remove the items inside each group.
 */
export function TaskChecklists({
  checklists,
  onChange,
}: {
  checklists: TaskChecklist[];
  onChange: (checklists: TaskChecklist[]) => void;
}) {
  function updateGroup(id: string, patch: Partial<TaskChecklist>) {
    onChange(
      checklists.map((group) =>
        group.id === id ? { ...group, ...patch } : group,
      ),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {checklists.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-muted-foreground text-sm">
          No to-do group yet. Add one to break this task into steps.
        </p>
      ) : null}
      {checklists.map((group) => (
        <ChecklistGroup
          key={group.id}
          group={group}
          onChange={(patch) => updateGroup(group.id, patch)}
          onRemove={() =>
            onChange(checklists.filter((item) => item.id !== group.id))
          }
        />
      ))}
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() =>
          onChange([
            ...checklists,
            { id: newId("list"), title: "New to-do group", items: [] },
          ])
        }
      >
        <PlusIcon data-icon="inline-start" />
        Add to-do group
      </Button>
    </div>
  );
}

function ChecklistGroup({
  group,
  onChange,
  onRemove,
}: {
  group: TaskChecklist;
  onChange: (patch: Partial<TaskChecklist>) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const done = group.items.filter((item) => item.done).length;
  const percent = group.items.length
    ? Math.round((done / group.items.length) * 100)
    : 0;

  function addItem() {
    const text = draft.trim();
    if (!text) return;
    onChange({
      items: [...group.items, { id: newId("item"), text, done: false }],
    });
    setDraft("");
  }

  return (
    <section
      aria-label={group.title}
      className="flex flex-col gap-3 rounded-xl border p-3"
    >
      <div className="flex items-center gap-2">
        <Input
          aria-label="To-do group name"
          value={group.title}
          onChange={(event) => onChange({ title: event.target.value })}
          className="h-8 border-transparent px-2 font-medium shadow-none hover:border-input focus-visible:border-ring"
        />
        <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
          {done}/{group.items.length}
        </span>
        <Button
          variant="destructive"
          size="icon-sm"
          aria-label={`Delete group ${group.title}`}
          // An empty group goes at once; one with items asks first.
          onClick={() =>
            group.items.length > 0 ? setConfirmRemove(true) : onRemove()
          }
        >
          <Trash2Icon />
        </Button>
      </div>
      <Progress value={percent} aria-label={`${group.title} progress`} />
      <ul className="flex flex-col gap-1">
        {group.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <Checkbox
              aria-label={`Done: ${item.text}`}
              checked={item.done}
              onCheckedChange={(checked) =>
                onChange({
                  items: group.items.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, done: checked === true }
                      : entry,
                  ),
                })
              }
            />
            <Input
              aria-label="To-do item"
              value={item.text}
              onChange={(event) =>
                onChange({
                  items: group.items.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, text: event.target.value }
                      : entry,
                  ),
                })
              }
              className={
                "h-8 border-transparent px-2 shadow-none hover:border-input focus-visible:border-ring" +
                (item.done ? " text-muted-foreground line-through" : "")
              }
            />
            <Button
              variant="destructive"
              size="icon-sm"
              aria-label={`Delete item ${item.text}`}
              onClick={() =>
                onChange({
                  items: group.items.filter((entry) => entry.id !== item.id),
                })
              }
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <Input
          aria-label={`Add item to ${group.title}`}
          placeholder="Add a to-do item…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              addItem();
            }
          }}
          className="h-8"
        />
        <Button
          variant="outline"
          size="sm"
          disabled={!draft.trim()}
          onClick={addItem}
        >
          Add
        </Button>
      </div>
      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{group.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the group and its {group.items.length}{" "}
              {group.items.length === 1 ? "item" : "items"}. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onRemove}>
              Delete group
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
