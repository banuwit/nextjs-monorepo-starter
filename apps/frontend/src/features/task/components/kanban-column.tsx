"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { groupToneClass } from "../utils/task-group-tone";
import { isTaskOverdue } from "../utils/task-options";
import { SortableTaskCard } from "./sortable-task-card";
import type { Column, Task } from "../types/task";

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onAdd: (columnId: Column["id"]) => void;
  onOpen: (taskId: string) => void;
}

export function KanbanColumn({
  column,
  tasks,
  onAdd,
  onOpen,
}: KanbanColumnProps) {
  // Droppable so a card can land in an empty column; columns themselves stay put.
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex min-h-0 flex-col rounded-t-xl border transition-colors",
        groupToneClass("columnId", column.id),
        isOver && "ring-2 ring-ring/40",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate font-medium text-base leading-none">
            {column.title}
          </h2>
          <Badge
            variant="outline"
            className="bg-background tabular-nums text-foreground"
            aria-label={`${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
          >
            {tasks.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mr-2 text-muted-foreground"
          aria-label={`Add task to ${column.title}`}
          onClick={() => onAdd(column.id)}
        >
          <Plus />
        </Button>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-y-contain px-3 pb-3 [scrollbar-color:var(--border)_transparent] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              columnId={column.id}
              overdue={isTaskOverdue(task.dueDate, column.id)}
              onOpen={onOpen}
            />
          ))}
          <Button
            variant="ghost"
            className="w-full shrink-0 justify-center text-muted-foreground"
            aria-label={`Add task to ${column.title}`}
            onClick={() => onAdd(column.id)}
          >
            <Plus />
            Add task
          </Button>
        </div>
      </SortableContext>
    </section>
  );
}
