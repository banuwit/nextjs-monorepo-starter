"use client";

import { Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { MyTask } from "../types/my-task";
import {
  checklistProgress,
  formatDate,
  isOverdue,
  taskScopes,
} from "../utils/my-task";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { MyTaskStatusSelect, type StatusChange } from "./my-task-status-select";

function Detail({
  label,
  wide,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1", wide && "sm:col-span-2")}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm wrap-anywhere">{children}</dd>
    </div>
  );
}

/** One task: its status and to-do items can change, and it can be deleted. */
export function MyTaskDetailSheet({
  task,
  open,
  today,
  onOpenChange,
  onStatusChange,
  onToggleItem,
  onDelete,
}: {
  /** Stays set while the sheet closes, so its content does not vanish mid-animation. */
  task: MyTask | undefined;
  open: boolean;
  today: string;
  onOpenChange: (open: boolean) => void;
  onStatusChange: StatusChange;
  onToggleItem: (task: MyTask, itemId: string) => void;
  onDelete: (task: MyTask) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!task) return null;
  const overdue = isOverdue(task, today);
  const { done, total } = checklistProgress(task);
  const scope = taskScopes[task.scope];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b p-6 pr-12">
          <SheetTitle className="wrap-anywhere">{task.title}</SheetTitle>
          <SheetDescription>
            {task.projectName} · {task.milestone}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Status">
              <MyTaskStatusSelect task={task} onChange={onStatusChange} />
            </Detail>
            <Detail label="Scope">
              <StatusBadge tone={scope.tone}>{scope.label}</StatusBadge>
            </Detail>
            <Detail label="Start date">{formatDate(task.startDate)}</Detail>
            <Detail label="Due date">
              <span className={cn(overdue && "font-medium text-destructive")}>
                {formatDate(task.dueDate)}
                {overdue && " · Overdue"}
              </span>
            </Detail>
            <Detail label="Feature">{task.feature}</Detail>
            <Detail label="Tags">
              {task.tags.length ? (
                <span className="flex flex-wrap gap-1">
                  {task.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </span>
              ) : (
                "—"
              )}
            </Detail>
            <Detail label="Note" wide>
              {task.note || "—"}
            </Detail>
          </dl>
          <section
            aria-labelledby="my-task-todo"
            className="flex flex-col gap-4 border-t pt-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 id="my-task-todo" className="text-sm font-medium">
                To-do list
              </h3>
              {total > 0 && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {done}/{total} done
                </span>
              )}
            </div>
            {!total && (
              <p className="text-sm text-muted-foreground">
                This task has no to-do items.
              </p>
            )}
            {task.checklists.map((group) => (
              <fieldset key={group.id} className="flex flex-col gap-2">
                <legend className="mb-2 text-xs font-medium text-muted-foreground">
                  {group.title}
                </legend>
                {group.items.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-2 text-sm"
                  >
                    <Checkbox
                      className="mt-0.5"
                      checked={item.done}
                      onCheckedChange={() => onToggleItem(task, item.id)}
                    />
                    <span
                      className={cn(
                        "min-w-0 wrap-anywhere",
                        item.done && "text-muted-foreground line-through",
                      )}
                    >
                      {item.text}
                    </span>
                  </label>
                ))}
              </fieldset>
            ))}
          </section>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-6">
          <Button variant="destructive" onClick={() => setConfirming(true)}>
            <Trash2Icon data-icon="inline-start" />
            Delete task
          </Button>
          <Link
            href={`/task/${task.projectId}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Open project board
          </Link>
        </div>
        <DeleteTaskDialog
          task={task}
          open={confirming}
          onOpenChange={setConfirming}
          onDelete={onDelete}
        />
      </SheetContent>
    </Sheet>
  );
}
