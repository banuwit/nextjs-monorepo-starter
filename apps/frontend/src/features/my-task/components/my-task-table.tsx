"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ChevronRightIcon, ListChecksIcon, Trash2Icon } from "lucide-react";
import {
  createContext,
  use,
  useState,
  type ComponentProps,
  type SyntheticEvent,
} from "react";

import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";

import type { MyTask, MyTaskGroup } from "../types/my-task";
import {
  checklistProgress,
  formatDate,
  groupOf,
  isOverdue,
  sortMyTasks,
  taskScopes,
} from "../utils/my-task";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { MyTaskStatusSelect, type StatusChange } from "./my-task-status-select";

type Actions = {
  today: string;
  onOpen: (id: string) => void;
  onStatusChange: StatusChange;
};
/** Kept in context so the column definitions stay stable. */
const TaskActionsContext = createContext<Actions>({
  today: "",
  onOpen: () => {},
  onStatusChange: () => {},
});

function TitleCell({ task }: { task: MyTask }) {
  const { onOpen } = use(TaskActionsContext);
  const { done, total } = checklistProgress(task);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-haspopup="dialog"
        className="max-w-80 truncate rounded-sm text-left font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        title={task.title}
        onClick={() => onOpen(task.id)}
      >
        {task.title}
      </button>
      {total > 0 && (
        <span
          className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums"
          title={`${done} of ${total} to-do items done`}
        >
          <ListChecksIcon aria-hidden="true" className="size-3.5" />
          {done}/{total}
        </span>
      )}
    </div>
  );
}

function DueCell({ task }: { task: MyTask }) {
  const overdue = isOverdue(task, use(TaskActionsContext).today);
  return (
    <span
      className={cn("tabular-nums", overdue && "font-medium text-destructive")}
    >
      {formatDate(task.dueDate)}
      {overdue && <span className="sr-only"> (overdue)</span>}
    </span>
  );
}

function StatusCell({ task }: { task: MyTask }) {
  const { onStatusChange } = use(TaskActionsContext);
  return <MyTaskStatusSelect task={task} onChange={onStatusChange} />;
}

const columns: ColumnDef<DataGridFeatures, MyTask>[] = [
  {
    id: "title",
    header: () => <DataGridHeader title="Task" />,
    cell: ({ row }) => <TitleCell task={row.original} />,
  },
  {
    accessorKey: "projectName",
    header: () => <DataGridHeader title="Project" />,
  },
  {
    accessorKey: "milestone",
    header: () => <DataGridHeader title="Milestone" />,
  },
  {
    id: "scope",
    header: () => <DataGridHeader title="Scope" />,
    cell: ({ row }) => {
      const { label, tone } = taskScopes[row.original.scope];
      return <StatusBadge tone={tone}>{label}</StatusBadge>;
    },
  },
  {
    id: "startDate",
    header: () => <DataGridHeader title="Start date" />,
    cell: ({ row }) => (
      <span className="tabular-nums">{formatDate(row.original.startDate)}</span>
    ),
  },
  {
    id: "dueDate",
    header: () => <DataGridHeader title="Due date" />,
    cell: ({ row }) => <DueCell task={row.original} />,
  },
  {
    id: "status",
    header: () => <DataGridHeader title="Status" />,
    cell: ({ row }) => <StatusCell task={row.original} />,
  },
];

export function MyTaskTable({
  tasks,
  groupBy,
  filtered,
  onDelete,
  ...actions
}: Actions & {
  tasks: MyTask[];
  groupBy: MyTaskGroup;
  filtered: boolean;
  onDelete: (task: MyTask) => void;
}) {
  // Finished work starts folded away. Keys of different groupings never clash.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    new Set(["done", "cancel"]),
  );

  // The task whose row was right-clicked or long-pressed.
  const [menuTask, setMenuTask] = useState<MyTask>();
  const [confirming, setConfirming] = useState(false);

  function pickRow(event: SyntheticEvent) {
    const row = (event.target as Element).closest("[data-task-id]");
    const task = tasks.find(
      ({ id }) => id === row?.getAttribute("data-task-id"),
    );
    if (task) setMenuTask(task);
    // Headers and empty space keep the menu of the browser.
    else event.stopPropagation();
  }

  function toggle(key: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  return (
    <TaskActionsContext value={actions}>
      <ContextMenu>
        <ContextMenuTrigger
          className="min-w-0 select-auto"
          onContextMenuCapture={pickRow}
          onTouchStartCapture={pickRow}
        >
          <DataGridClient
            columns={columns}
            data={sortMyTasks(tasks, groupBy)}
            getRowId={(task) => task.id}
            getRowProps={(task) =>
              ({ "data-task-id": task.id }) as ComponentProps<"tr">
            }
            pagination="none"
            showVisibilityToggle={false}
            showHeaderVisibilityToggle={false}
            tableProps={{ "aria-label": "My tasks" }}
            emptyTitle={filtered ? "No matching tasks" : "No tasks yet"}
            emptyDescription={
              filtered
                ? "Change the search or reset the filters."
                : "Tasks assigned to you show up here."
            }
            rowGrouping={{
              getKey: (task) => groupOf(task, groupBy).key,
              isCollapsed: (key) => collapsed.has(key),
              renderHeader: ({ key, rows }) => {
                const open = !collapsed.has(key);
                const [first] = rows;
                if (!first) return null;
                const { label, tone, project } = groupOf(first, groupBy);
                const name = project ? `${label}, ${project}` : label;
                return (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={open}
                    aria-label={`${open ? "Collapse" : "Expand"} ${name}, ${rows.length} ${rows.length === 1 ? "task" : "tasks"}`}
                    onClick={() => toggle(key)}
                  >
                    <ChevronRightIcon
                      data-icon="inline-start"
                      className={cn(
                        "transition-transform motion-reduce:transition-none",
                        open && "rotate-90",
                      )}
                    />
                    {tone ? (
                      <StatusBadge tone={tone}>{label}</StatusBadge>
                    ) : (
                      label
                    )}
                    {project && (
                      <span className="font-normal text-muted-foreground">
                        {project}
                      </span>
                    )}
                    <Badge variant="outline" className="tabular-nums">
                      {rows.length}
                    </Badge>
                  </Button>
                );
              },
            }}
          />
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            variant="destructive"
            onClick={() => setConfirming(true)}
          >
            <Trash2Icon />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <DeleteTaskDialog
        task={menuTask}
        open={confirming}
        onOpenChange={setConfirming}
        onDelete={onDelete}
      />
    </TaskActionsContext>
  );
}
