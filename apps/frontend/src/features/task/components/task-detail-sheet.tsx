"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { columns } from "@/mocks/task.mock";

import type { ColumnId, Task, TaskChecklist } from "../types/task";
import { TaskChecklists } from "./task-checklists";
import {
  TaskDueDate,
  TaskOwner,
  TaskPriorityBadge,
  TaskTeamBadge,
} from "./task-meta";

/** Id of the button that opens a task, so focus can return to it after the card moved. */
export const taskOpenId = (taskId: string) => `task-open-${taskId}`;

/** Details of one task. Changes apply to the board at once; there is nothing to save. */
export function TaskDetailSheet({
  task,
  columnId,
  open,
  onClose,
  onMove,
  onChecklistsChange,
}: {
  task: Task;
  columnId: ColumnId;
  open: boolean;
  onClose: () => void;
  onMove: (columnId: ColumnId) => void;
  onChecklistsChange: (checklists: TaskChecklist[]) => void;
}) {
  const label = "text-muted-foreground";
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
        finalFocus={() => document.getElementById(taskOpenId(task.id)) ?? true}
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle>{task.title}</SheetTitle>
          <SheetDescription>
            {task.description || "No description."}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
            <dt className={label} id="task-detail-status">
              Status
            </dt>
            <dd>
              <NativeSelect
                aria-labelledby="task-detail-status"
                value={columnId}
                onChange={(event) => onMove(event.target.value as ColumnId)}
              >
                {columns.map((column) => (
                  <NativeSelectOption key={column.id} value={column.id}>
                    {column.title}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </dd>
            <dt className={label}>Priority</dt>
            <dd>
              <TaskPriorityBadge priority={task.priority} />
            </dd>
            <dt className={label}>Owner</dt>
            <dd>
              <TaskOwner owner={task.owner} />
            </dd>
            <dt className={label}>Team</dt>
            <dd>
              <TaskTeamBadge team={task.team} />
            </dd>
            <dt className={label}>Due date</dt>
            <dd>
              <TaskDueDate dueDate={task.dueDate} />
            </dd>
            <dt className={label}>Progress</dt>
            <dd className="flex items-center gap-3">
              <Progress
                value={task.progress}
                aria-label="Task progress"
                className="min-w-0 flex-1"
              />
              <span className="tabular-nums">{task.progress}%</span>
            </dd>
          </dl>
          <section className="flex flex-col gap-3">
            <h3 className="font-heading font-medium">To-do</h3>
            <TaskChecklists
              checklists={task.checklists ?? []}
              onChange={onChecklistsChange}
            />
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
