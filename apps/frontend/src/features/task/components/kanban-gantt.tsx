"use client";

import * as React from "react";

import { addDays, format, parseISO } from "date-fns";
import { GanttChartSquare, PanelRight } from "lucide-react";

import {
  Gantt,
  type GanttColumn,
  type GanttColumnContext,
} from "@/components/gantt/gantt";
import { GanttNav } from "@/components/gantt/gantt-nav";
import type {
  GanttEvent,
  GanttProposedUpdate,
  GanttResource,
  GanttResourceReorder,
} from "@/components/gantt/gantt-types";
import { GanttView } from "@/components/gantt/gantt-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { columns } from "../utils/task-options";
import { TaskStatusBadge } from "./task-meta";
import type { BoardState, ColumnId, Task } from "../types/task";
import { flattenBoard, type Placement } from "../utils/task-board";
import { groupToneClass } from "../utils/task-group-tone";
import { formatTaskDate, statusTones } from "../utils/task-options";
import {
  getGroupKeys,
  getGroupMoveError,
  getTaskFieldValue,
  groupLabel,
  type GroupField,
} from "../utils/task-table";
import { toast } from "@/components/ui/toast";
import { useTaskReference } from "./task-reference";
import {
  eventColorForTone,
  openingDate,
  isSchedulable,
} from "@/components/calendar/schedule-events";

interface KanbanGanttProps {
  board: BoardState;
  columnOrder: ColumnId[];
  onBoardChange: (board: BoardState) => void;
  /** Opens the detail sheet of a task. */
  onOpen: (taskId: string) => void;
  /** Saves a task title edited in place. */
  onTitleChange: (taskId: string, title: string) => void;
  /** A row dropped in a section: gives the task the section's value and places it in the manual order. */
  onMoveTask: (taskId: string, value: string, placement: Placement) => void;
  /** Section rows by this column; `null` or status keeps the status sections. */
  groupBy: GroupField | null;
}

/** Bar color per status, so a bar matches the status badge of its task. */
const columnBars = Object.fromEntries(
  Object.entries(statusTones).map(([id, tone]) => [
    id,
    eventColorForTone(tone),
  ]),
) as Record<ColumnId, string>;

/** Task title as an input: Enter or leaving the field saves, Escape cancels. */
function TitleInput({
  value,
  onCommit,
  onCancel,
}: {
  value: string;
  onCommit: (title: string) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = React.useState(value);
  const finished = React.useRef(false);

  function finish(save: boolean) {
    if (finished.current) return;
    finished.current = true;
    const title = draft.trim();
    if (save && title) onCommit(title);
    else onCancel();
  }

  return (
    <Input
      autoFocus
      aria-label="Task"
      className="h-6 min-w-0 flex-1 px-1.5 text-sm"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(event) => {
        // Keep typing away from the timeline's own keyboard shortcuts.
        event.stopPropagation();
        if (event.key === "Enter" && !event.nativeEvent.isComposing)
          finish(true);
        else if (event.key === "Escape") finish(false);
      }}
    />
  );
}

/** Hidden until the row is hovered or focused; same behavior as the table's row actions. */
const rowActionClass =
  "shrink-0 opacity-0 transition-opacity group-focus-within/gantt-row:opacity-100 group-hover/gantt-row:opacity-100 group-data-hover/gantt-row:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none";

/** A bar needs both dates. */
const hasSpan = (task: Task) => isSchedulable(task.startDate, task.dueDate);

/** Lays the board out on a timeline using each task's own start and due dates; a task missing a date has a row without a bar. */
function buildTimeline(
  board: BoardState,
  columnOrder: ColumnId[],
  groupBy: GroupField | null,
) {
  const resources: GanttResource[] = [];
  const events: GanttEvent<Task>[] = [];

  if (groupBy && groupBy !== "columnId") {
    const tasks = flattenBoard(board);
    for (const key of getGroupKeys(groupBy, tasks, [])) {
      const group = tasks.filter(
        (task) => getTaskFieldValue(task, groupBy) === key,
      );
      resources.push({
        id: `group:${key}`,
        title: groupLabel(groupBy, key),
        rowClassName: groupToneClass(groupBy, key),
        children: group.map((task) => ({ id: task.id, title: task.title })),
      });
      for (const task of group.filter(hasSpan))
        events.push({
          id: `bar-${task.id}`,
          title: task.title,
          start: parseISO(task.startDate),
          end: addDays(parseISO(task.dueDate), 1),
          allDay: true,
          color: columnBars[task.columnId],
          resourceId: task.id,
          data: task,
        });
    }
    return resources.length > 0 ? { events, resources } : null;
  }

  for (const columnId of columnOrder) {
    const tasks = board[columnId];
    if (tasks.length === 0) continue;

    const column = columns.find((item) => item.id === columnId);

    resources.push({
      id: columnId,
      title: column?.title ?? columnId,
      rowClassName: groupToneClass("columnId", columnId),
      children: tasks.map((task) => ({ id: task.id, title: task.title })),
    });

    for (const task of tasks.filter(hasSpan)) {
      // `end` is exclusive, so add a day to keep the due date inside the bar.
      events.push({
        id: `bar-${task.id}`,
        title: task.title,
        start: parseISO(task.startDate),
        end: addDays(parseISO(task.dueDate), 1),
        allDay: true,
        color: columnBars[columnId],
        resourceId: task.id,
        data: task,
      });
    }
  }

  return resources.length > 0 ? { events, resources } : null;
}

export function KanbanGantt({
  board,
  columnOrder,
  onBoardChange,
  onOpen,
  onTitleChange,
  onMoveTask,
  groupBy,
}: KanbanGanttProps) {
  const { getFeatureOptions, getMilestoneOptions } = useTaskReference();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const timeline = React.useMemo(
    () => buildTimeline(board, columnOrder, groupBy),
    [board, columnOrder, groupBy],
  );
  // Status column: group rows stay empty, task rows show their status.
  const treeColumns = React.useMemo(() => {
    const statusById = new Map<string, ColumnId>();
    for (const columnId of columnOrder)
      for (const task of board[columnId]) statusById.set(task.id, columnId);
    return [
      {
        id: "status",
        title: "Status",
        width: 120,
        render: ({ resource, isGroup }: GanttColumnContext) => {
          const columnId = isGroup ? undefined : statusById.get(resource.id);
          return columnId ? <TaskStatusBadge columnId={columnId} /> : null;
        },
      },
    ] satisfies GanttColumn[];
  }, [board, columnOrder]);

  function handleEventUpdate({ end, event, start }: GanttProposedUpdate<Task>) {
    const taskId = event.data?.id;
    const columnId = taskId
      ? columnOrder.find((id) => board[id].some((task) => task.id === taskId))
      : undefined;
    if (!taskId || !columnId) return false;

    // `end` is exclusive, so the last day of the bar is the day before it.
    const dueDate = format(addDays(end, -1), "yyyy-MM-dd");
    const startDate = format(start, "yyyy-MM-dd");

    onBoardChange({
      ...board,
      [columnId]: board[columnId].map((task) =>
        task.id === taskId ? { ...task, dueDate, startDate } : task,
      ),
    });

    return true;
  }

  const field: GroupField = groupBy ?? "columnId";

  /** Group value of a section row: status sections are the column ids, the others `group:<value>`. */
  function sectionValue(parentId: string | null): string | null {
    if (!parentId) return null;
    if (field !== "columnId")
      return parentId.startsWith("group:")
        ? parentId.slice("group:".length)
        : null;
    return columnOrder.includes(parentId as ColumnId) ? parentId : null;
  }

  /** Why a row cannot be dropped there, e.g. a feature of another project; `null` when it can. */
  function moveError({
    parentId,
    resourceId,
  }: GanttResourceReorder): string | null {
    const value = sectionValue(parentId);
    if (value === null) return "Drop the task inside a section.";
    const task = flattenBoard(board).find((item) => item.id === resourceId);
    if (!task) return "The task could not be found.";
    if (getTaskFieldValue(task, field) === value) return null;
    return (
      getGroupMoveError(
        task,
        field,
        value,
        getFeatureOptions(task.projectId),
        getMilestoneOptions(task.projectId),
      ) ?? null
    );
  }

  function canReorderTask(proposal: GanttResourceReorder) {
    return moveError(proposal) === null;
  }

  /** Any section takes the row: it gets the section's value and sits where it was dropped. */
  function handleResourceReorder(proposal: GanttResourceReorder) {
    const value = sectionValue(proposal.parentId);
    if (value === null || moveError(proposal) !== null) return false;
    const ids =
      proposal.resources
        .find((resource) => resource.id === proposal.parentId)
        ?.children?.map((resource) => resource.id) ?? [];
    const position = ids.indexOf(proposal.resourceId);
    onMoveTask(proposal.resourceId, value, {
      beforeId: ids[position + 1] ?? null,
      afterId: ids[position - 1] ?? null,
    });
  }

  if (!timeline) {
    return (
      <div className="w-full min-w-0 px-(--card-spacing) pb-(--card-spacing)">
        <div className="flex h-[max(32rem,calc(100dvh-14rem))] min-h-0 items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <GanttChartSquare />
              </EmptyMedia>
              <EmptyTitle>Nothing to schedule</EmptyTitle>
              <EmptyDescription>
                Add a task to the board to see it plotted on the timeline.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden px-(--card-spacing) pb-(--card-spacing)">
      <div className="min-h-0 flex-1">
        <Gantt
          key={columnOrder.join("-")}
          events={timeline.events}
          resources={timeline.resources}
          defaultScale="month"
          defaultDate={openingDate(timeline.events)}
          defaultInteractions={{
            drag: true,
            resize: true,
            selectSlot: false,
          }}
          onEventUpdate={handleEventUpdate}
          canReorderResource={canReorderTask}
          onResourceReorder={handleResourceReorder}
          onResourceReorderReject={(proposal) =>
            toast.add({
              title: "Task not moved",
              description: moveError(proposal) ?? undefined,
            })
          }
          rowCheckboxes={false}
          renderEvent={({ occurrence }) => {
            const task = occurrence.event.data as Task | undefined;
            return task ? (
              <span className="truncate font-medium text-xs tabular-nums">
                {formatTaskDate(task.startDate)} -{" "}
                {formatTaskDate(task.dueDate)}
              </span>
            ) : null;
          }}
          renderResourceLabel={({ resource, isGroup }) =>
            isGroup ? (
              <>
                <span className="truncate">{resource.title}</span>
                <Badge
                  variant="outline"
                  className="ms-2 shrink-0 bg-background tabular-nums text-foreground"
                  aria-label={`${resource.children?.length ?? 0} tasks`}
                >
                  {resource.children?.length ?? 0}
                </Badge>
              </>
            ) : editingId === resource.id ? (
              <TitleInput
                value={resource.title}
                onCommit={(title) => {
                  if (title !== resource.title)
                    onTitleChange(resource.id, title);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                {/* The title is the edit control: a click turns it into an input. */}
                <button
                  type="button"
                  className="min-w-0 flex-1 cursor-text truncate rounded-sm text-left outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
                  title={resource.title}
                  aria-label={`Edit ${resource.title}`}
                  onClick={() => setEditingId(resource.id)}
                >
                  {resource.title}
                </button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className={rowActionClass}
                  aria-label={`Open details of ${resource.title}`}
                  onClick={() => onOpen(resource.id)}
                >
                  <PanelRight className="text-muted-foreground opacity-70" />
                </Button>
              </>
            )
          }
          columns={treeColumns}
          treePanel={{ width: 560, nameColumnWidth: 440 }}
          className="h-full w-full text-sm"
        >
          {/* No rule under Today / scale: the toolbar sits in the card, the table header follows. */}
          <GanttNav className="min-w-0 border-b-0" />
          {/* The table keeps its own border, now that the rule under the toolbar is gone. */}
          <GanttView className="rounded-md border" />
        </Gantt>
      </div>
    </div>
  );
}
