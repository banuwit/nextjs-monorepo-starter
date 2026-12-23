"use client";

import { useSortable } from "@dnd-kit/sortable";

import { cn } from "@/lib/utils";

import { TaskCard } from "./task-card";
import type { ColumnId, Task } from "../types/task";

export function SortableTaskCard({
  task,
  columnId,
  onOpen,
}: {
  task: Task;
  columnId: ColumnId;
  onOpen: (taskId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", task },
  });

  return (
    <div
      // As the activator, only the card itself starts a keyboard drag, not the title button in it.
      ref={(node) => {
        setNodeRef(node);
        setActivatorNodeRef(node);
      }}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={cn("touch-none", isDragging && "opacity-30")}
      {...attributes}
      {...listeners}
      role="group"
      aria-label={`Move ${task.title}`}
    >
      <TaskCard task={task} columnId={columnId} onOpen={onOpen} />
    </div>
  );
}
