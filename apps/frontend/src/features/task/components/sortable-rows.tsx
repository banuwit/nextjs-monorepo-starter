"use client";

import type { ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { GripVerticalIcon } from "lucide-react";

import { cn } from "@/lib/utils";

// A stable object: new options on every render would re-attach the sensor and cancel a drag in progress.
const pointerOptions = { activationConstraint: { distance: 4 } };

function SortableRow({
  id,
  label,
  onMove,
  children,
}: {
  id: string;
  label: string;
  /** Moves the row one place up (-1) or down (1). */
  onMove: (delta: -1 | 1) => void;
  children: (handle: ReactNode) => ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const handle = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      aria-label={`Reorder ${label}`}
      title="Drag to reorder, or use the up and down arrow keys"
      className="flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground/70 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      {...attributes}
      // dnd-kit describes Space-to-drag here; the grip moves with the arrow keys instead.
      aria-describedby={undefined}
      {...listeners}
      onKeyDown={(event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        onMove(event.key === "ArrowUp" ? -1 : 1);
      }}
    >
      <GripVerticalIcon className="size-4" />
    </button>
  );
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={cn(
        "relative list-none bg-popover",
        isDragging && "z-10 opacity-80 shadow-md",
      )}
    >
      {children(handle)}
    </li>
  );
}

/**
 * A vertical list the user can reorder by dragging the grip, or with the up and down arrow keys
 * while the grip has the focus. `onReorder` receives the ids in their new order. The list pads itself, so the focus
 * ring of its first and last control is never cut off by the scroll area.
 */
export function SortableRows<T extends { value: string; label: string }>({
  items,
  onReorder,
  className,
  children,
}: {
  items: T[];
  onReorder: (ids: string[]) => void;
  className?: string;
  /** One row; `handle` is the grip to place wherever it belongs in the row. */
  children: (item: T, handle: ReactNode) => ReactNode;
}) {
  const sensors = useSensors(useSensor(PointerSensor, pointerOptions));
  const ids = items.map((item) => item.value);

  /** Moves one row a place; the grip keeps the focus because the row keeps its key. */
  function moveBy(id: string, delta: -1 | 1) {
    const from = ids.indexOf(id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= ids.length) return;
    onReorder(arrayMove(ids, from, to));
  }

  function end(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(ids, from, to));
  }

  return (
    <DndContext
      id="sortable-rows"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={end}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul
          className={cn("flex flex-col gap-2 overflow-y-auto p-1", className)}
        >
          {items.map((item) => (
            <SortableRow
              key={item.value}
              id={item.value}
              label={item.label}
              onMove={(delta) => moveBy(item.value, delta)}
            >
              {(handle) => children(item, handle)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
