"use client";

import { CalendarDays, ListChecks } from "lucide-react";

import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

import type { ColumnId, TaskChecklist, TaskScope } from "../types/task";
import {
  columns,
  formatTaskDate,
  getChecklistProgress,
  scopeTones,
  statusTones,
  taskScopes,
} from "../utils/task-options";

export function TaskStatusBadge({ columnId }: { columnId: ColumnId }) {
  const column = columns.find((item) => item.id === columnId);
  return (
    <StatusBadge tone={statusTones[columnId]} className="shrink-0">
      {column?.title ?? columnId}
    </StatusBadge>
  );
}

export function TaskScopeBadge({ scope }: { scope: TaskScope }) {
  const title = taskScopes.find((item) => item.id === scope)?.title ?? scope;
  return (
    <StatusBadge tone={scopeTones[scope]} className="shrink-0">
      {title}
    </StatusBadge>
  );
}

export function TaskPerson({
  name,
  compact = false,
  showName = true,
}: {
  name: string;
  compact?: boolean;
  /** `false` shows the avatar only; the name stays as tooltip and label. */
  showName?: boolean;
}) {
  const textSize = compact ? "text-xs" : "text-sm";
  if (!name)
    return (
      <span className={cn("text-muted-foreground", textSize)}>Unassigned</span>
    );
  return (
    <div className="flex min-w-0 items-center gap-1.5" title={name}>
      <PersonAvatar
        name={name}
        // The fallback sets its own text size, so it has to be targeted directly.
        className="size-5 *:data-[slot=avatar-fallback]:text-[9px]"
        aria-label={name}
      />
      {showName ? (
        <span className={cn("truncate text-muted-foreground", textSize)}>
          {name}
        </span>
      ) : null}
    </div>
  );
}

export function TaskDate({
  value,
  overdue = false,
}: {
  value: string;
  /** Colors the date as a warning; the label says why for assistive tech. */
  overdue?: boolean;
}) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-1.5",
        overdue ? "text-destructive" : "text-muted-foreground",
      )}
      title={overdue ? "Overdue" : undefined}
    >
      <CalendarDays className="size-3 shrink-0" />
      <span className="truncate text-sm tabular-nums">
        {formatTaskDate(value)}
      </span>
      {overdue ? <span className="sr-only">(overdue)</span> : null}
    </span>
  );
}

/** "23 Nov 2026 - 27 Nov 2026". */
export function TaskDateRange({
  start,
  due,
  overdue = false,
}: {
  start: string;
  due: string;
  overdue?: boolean;
}) {
  return (
    <span
      className={cn(
        "shrink-0 text-xs tabular-nums",
        overdue ? "font-medium text-destructive" : "text-muted-foreground",
      )}
      title={overdue ? "Overdue" : undefined}
    >
      {start || due
        ? `${formatTaskDate(start)} - ${formatTaskDate(due)}`
        : "No dates"}
      {overdue ? <span className="sr-only"> (overdue)</span> : null}
    </span>
  );
}

/** "3/7" counter of finished to-do items across every group of a task. */
export function TaskChecklistProgress({
  checklists,
  className,
}: {
  checklists: TaskChecklist[];
  className?: string;
}) {
  const { done, total } = getChecklistProgress(checklists);
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-muted-foreground text-sm tabular-nums",
        total > 0 && done === total && "text-emerald-700 dark:text-emerald-400",
        className,
      )}
      title={`${done} of ${total} to-do items done`}
    >
      <ListChecks className="size-3.5" />
      {total > 0 ? `${done}/${total}` : "—"}
    </span>
  );
}
