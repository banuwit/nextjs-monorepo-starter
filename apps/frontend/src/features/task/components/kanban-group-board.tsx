"use client";

import { useState } from "react";
import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { groupToneClass } from "../utils/task-group-tone";
import { isTaskOverdue } from "../utils/task-options";
import type { Placement } from "../utils/task-board";
import { SortableTaskCard } from "./sortable-task-card";
import { TaskCard } from "./task-card";
import { useTaskReference } from "./task-reference";
import type { BoardTask } from "../types/task-board";
import {
  getGroupKeys,
  getGroupMoveError,
  getTaskFieldValue,
  groupLabel,
  updateTaskDraft,
  type GroupField,
} from "../utils/task-table";

const columnPrefix = "group:";

/**
 * Moves a task into the group under `overId` (a card or a column) and returns the
 * new order, or `null` when the task is already in that group. The task takes the
 * group's value and sits before the card it hovers, or last in an empty column.
 * Used while dragging so the card leaves its column and the others make room.
 */
function moveAcrossGroups(
  list: BoardTask[],
  activeId: string,
  overId: string,
  groupBy: GroupField,
): BoardTask[] | null {
  const moving = list.find((task) => task.id === activeId);
  if (!moving) return null;
  const overTask = list.find((task) => task.id === overId);
  const target = overTask
    ? getTaskFieldValue(overTask, groupBy)
    : overId.startsWith(columnPrefix)
      ? overId.slice(columnPrefix.length)
      : null;
  if (target === null || target === getTaskFieldValue(moving, groupBy))
    return null;
  const [updated] = updateTaskDraft(
    [moving],
    activeId,
    groupBy,
    target,
  ) as BoardTask[];
  if (!updated) return null;
  const rest = list.filter((task) => task.id !== activeId);
  let index = overTask ? rest.findIndex((task) => task.id === overTask.id) : -1;
  if (index < 0) {
    // Empty (or not hovered) column: after the last card of that group.
    let last = -1;
    rest.forEach((task, position) => {
      if (getTaskFieldValue(task, groupBy) === target) last = position;
    });
    index = last < 0 ? rest.length : last + 1;
  }
  return [...rest.slice(0, index), updated, ...rest.slice(index)];
}

/**
 * Board whose columns are the values of `groupBy` (project, milestone, scope, …)
 * instead of statuses. Dropping a card in another column gives the task that
 * column's value; dropping it on a card also moves it next to that card.
 */
export function KanbanGroupBoard({
  project,
  tasks,
  groupBy,
  onMove,
  onOpen,
  onAdd,
}: {
  project: string;
  /** Tasks after the toolbar filters, in board order. */
  tasks: BoardTask[];
  groupBy: GroupField;
  /** Writes `value` to the task's grouped field and places it in the manual order next to `placement`. */
  onMove: (taskId: string, value: string, placement: Placement) => void;
  onOpen: (taskId: string) => void;
  /** Starts a new task in the column with this group value. */
  onAdd: (value: string) => void;
}) {
  const { getFeatureOptions, getMilestoneOptions } = useTaskReference();
  const [activeId, setActiveId] = useState<string | null>(null);
  // Where the dragged card would land, shown live (like the status board) and
  // only written to the board on drop.
  const [preview, setPreview] = useState<BoardTask[] | null>(null);
  const shown = preview ?? tasks;
  const sensors = useSensors(
    // Mouse and touch apart: a finger may scroll a column, and only a long
    // press (TouchSensor delay) picks a card up.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );
  // Columns come from the real tasks, so one does not vanish while its last card is carried away.
  const keys = getGroupKeys(groupBy, tasks, getMilestoneOptions(project));
  const activeTask = tasks.find((task) => task.id === activeId);

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const activeTaskId = String(active.id);
    const overId = String(over.id);
    setPreview(
      (current) =>
        moveAcrossGroups(current ?? tasks, activeTaskId, overId, groupBy) ??
        current,
    );
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const activeTaskId = String(active.id);
    const task = tasks.find((item) => item.id === activeTaskId);
    let list = preview ?? tasks;
    setActiveId(null);
    setPreview(null);
    if (!over || !task) return;
    const overId = String(over.id);
    list = moveAcrossGroups(list, activeTaskId, overId, groupBy) ?? list;
    const moved = list.find((item) => item.id === activeTaskId);
    if (!moved) return;
    const value = getTaskFieldValue(moved, groupBy);

    if (value !== getTaskFieldValue(task, groupBy)) {
      const error = getGroupMoveError(
        task,
        groupBy,
        value,
        getFeatureOptions(task.projectId),
        getMilestoneOptions(task.projectId),
      );
      if (error) {
        toast.add({ title: "Task not moved", description: error });
        return;
      }
    }

    // Order inside the target column: dropping on a sibling puts the card at its spot.
    let column = list
      .filter((item) => getTaskFieldValue(item, groupBy) === value)
      .map((item) => item.id);
    const from = column.indexOf(activeTaskId);
    const to = column.indexOf(overId);
    if (to >= 0 && from >= 0 && from !== to)
      column = arrayMove(column, from, to);
    const position = column.indexOf(activeTaskId);
    const beforeId = column[position + 1] ?? null;
    const afterId = column[position - 1] ?? null;

    const originalColumn = tasks
      .filter(
        (item) =>
          getTaskFieldValue(item, groupBy) === getTaskFieldValue(task, groupBy),
      )
      .map((item) => item.id);
    const unchanged =
      value === getTaskFieldValue(task, groupBy) &&
      beforeId ===
        (originalColumn[originalColumn.indexOf(activeTaskId) + 1] ?? null);
    if (!unchanged) onMove(activeTaskId, value, { beforeId, afterId });
  }

  return (
    <DndContext
      id="kanban-group-board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragOver={handleDragOver}
      onDragCancel={() => {
        setActiveId(null);
        setPreview(null);
      }}
      onDragEnd={handleDragEnd}
    >
      <div className="grid min-h-0 min-w-full flex-1 auto-cols-[minmax(18rem,1fr)] grid-flow-col gap-4">
        {keys.map((key) => (
          <GroupColumn
            key={key}
            id={`${columnPrefix}${key}`}
            title={groupLabel(groupBy, key)}
            tasks={shown.filter(
              (task) => getTaskFieldValue(task, groupBy) === key,
            )}
            onOpen={onOpen}
            tone={groupToneClass(groupBy, key)}
            onAdd={() => onAdd(key)}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask ? (
          <TaskCard
            task={activeTask}
            columnId={activeTask.columnId}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function GroupColumn({
  id,
  title,
  tasks,
  tone,
  onOpen,
  onAdd,
}: {
  id: string;
  title: string;
  /** Background and text classes of the column, by the grouped value. */
  tone: string;
  tasks: BoardTask[];
  onOpen: (taskId: string) => void;
  onAdd: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <section
      ref={setNodeRef}
      aria-label={title}
      className={cn(
        "flex min-h-0 flex-col rounded-t-xl border transition-colors",
        tone,
        isOver && "ring-2 ring-ring/40",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate font-medium text-base leading-none">
            {title}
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
          aria-label={`Add task to ${title}`}
          onClick={onAdd}
        >
          <Plus />
        </Button>
      </div>
      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-y-contain px-3 pb-3 [scrollbar-color:var(--border)_transparent]">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              columnId={task.columnId}
              overdue={isTaskOverdue(task.dueDate, task.columnId)}
              onOpen={onOpen}
            />
          ))}
          <Button
            variant="ghost"
            className="w-full shrink-0 justify-center text-muted-foreground"
            aria-label={`Add task to ${title}`}
            onClick={onAdd}
          >
            <Plus />
            Add task
          </Button>
        </div>
      </SortableContext>
    </section>
  );
}
