"use client";

import { useSortable } from "@dnd-kit/sortable";

import { cn } from "@/lib/utils";

import { TaskCard } from "./task-card";
import type { ColumnId, Task } from "../types/task";

export function SortableTaskCard({
  task,
  columnId,
  overdue = false,
  onOpen,
}: {
  task: Task;
  columnId: ColumnId;
  overdue?: boolean;
  onOpen: (taskId: string) => void;
}) {
  const { listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: task.id,
      data: { type: "task", task },
    });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={cn(
        "cursor-pointer touch-manipulation select-none rounded-lg [-webkit-touch-callout:none] outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isDragging && "opacity-30",
      )}
      {...listeners}
      // Dragging is pointer and touch only. The card stays a focusable button
      // so keyboard users can still open the task with Enter or Space.
      role="button"
      tabIndex={0}
      aria-label={task.title}
      onClick={() => onOpen(task.id)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(task.id);
        }
      }}
    >
      <TaskCard task={task} columnId={columnId} overdue={overdue} />
    </div>
  );
}
