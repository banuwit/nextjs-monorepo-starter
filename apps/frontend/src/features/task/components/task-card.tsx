"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  TaskChecklistProgress,
  TaskDateRange,
  TaskPerson,
  TaskStatusBadge,
} from "./task-meta";
import type { ColumnId, Task } from "../types/task";
import { TaskTags } from "./task-tags";
import { getChecklistProgress } from "../utils/task-options";

export function TaskCard({
  task,
  columnId,
  isOverlay = false,
  overdue = false,
}: {
  task: Task;
  /** Status of the task, shown as a badge. */
  columnId: ColumnId;
  isOverlay?: boolean;
  /** Due date has passed while the task is still open. */
  overdue?: boolean;
}) {
  return (
    <article
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground shadow-xs",
        isOverlay && "w-68 rotate-1 shadow-lg",
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <TaskStatusBadge columnId={columnId} />
        <Badge variant="outline" className="max-w-full truncate">
          {task.milestone || "No milestone"}
        </Badge>
      </div>

      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-muted-foreground text-xs">
          {task.feature || "No feature"}
        </p>
        <h3 className="font-medium text-sm leading-snug [overflow-wrap:anywhere]">
          {task.title}
        </h3>
        <TaskTags
          projectId={task.projectId}
          tags={task.tags}
          max={3}
          className="mt-1"
        />
        {getChecklistProgress(task.checklists).total > 0 ? (
          <TaskChecklistProgress
            checklists={task.checklists}
            className="mt-1 text-xs"
          />
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <TaskPerson name={task.personInCharge} showName={false} />
        <TaskDateRange
          start={task.startDate}
          due={task.dueDate}
          overdue={overdue}
        />
      </div>
    </article>
  );
}
