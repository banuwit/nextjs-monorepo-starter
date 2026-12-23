"use client";

import { CalendarDaysIcon, Table2Icon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

import { AppBody } from "@/components/app-body";
import { ComboboxFilter } from "@/components/filter/combobox-filter";
import { ResetFiltersButton } from "@/components/filter/reset-filters-button";
import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useUrlState } from "@/hooks/use-url-state";
import { oneOf } from "@/utils/url-params";

import type { MyTask } from "../types/my-task";
import {
  filterMyTasks,
  noFilters,
  statusOptions,
  taskStatuses,
  toggleChecklistItem,
} from "../utils/my-task";
import {
  myTaskListParams,
  myTaskViews,
  readMyTaskList,
} from "../utils/my-task-url";
import { MyTaskDetailSheet } from "./my-task-detail-sheet";
import type { StatusChange } from "./my-task-status-select";
import { MyTaskTable } from "./my-task-table";

// FullCalendar is large and browser-only; load it when the calendar opens.
const MyTaskCalendar = dynamic(
  () => import("./my-task-calendar").then((module) => module.MyTaskCalendar),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="min-h-96 text-sm text-muted-foreground">
        Loading calendar…
      </p>
    ),
  },
);

const groupOptions = [
  { value: "status", label: "Status" },
  { value: "project", label: "Project" },
];

/** Tasks assigned to you in every project. Changes last while the page is open. */
export function MyTaskPage({
  today,
  initialTasks,
}: {
  today: string;
  initialTasks: MyTask[];
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const projectOptions = [
    ...new Map(initialTasks.map((task) => [task.projectId, task.projectName])),
  ].map(([value, label]) => ({ value, label }));
  const [list, setList] = useUrlState({
    parse: (params) =>
      readMyTaskList(
        params,
        projectOptions.map(({ value }) => value),
      ),
    format: myTaskListParams,
  });
  const { view, groupBy, ...filters } = list;
  // `?task=<id>` holds the open task, so it can be linked to.
  const [openId, setOpenId] = useUrlState({
    parse: (params) => params.get("task"),
    format: (task: string | null) => ({ task }),
  });
  // Kept while the sheet closes, so its content does not vanish mid-animation.
  const [shownId, setShownId] = useState(openId);
  if (openId && openId !== shownId) setShownId(openId);

  const visible = filterMyTasks(tasks, filters);
  const filtered =
    !!filters.query.trim() || !!filters.projectId || !!filters.statuses.length;

  const update = (next: MyTask) =>
    setTasks((current) =>
      current.map((task) => (task.id === next.id ? next : task)),
    );
  const changeStatus: StatusChange = (task, status) => {
    update({ ...task, status });
    // The row may have moved into a folded group.
    toast.add({
      type: "success",
      title: `Moved to ${taskStatuses[status].label}`,
      description: task.title,
    });
  };

  function deleteTask({ id, title }: MyTask) {
    setTasks((current) => current.filter((task) => task.id !== id));
    if (openId === id) setOpenId(null);
    toast.add({ type: "success", title: "Task deleted", description: title });
  }

  return (
    <AppBody>
      <PageHeading title="My Task" currentPage="My Task" />
      <Card className="min-w-0">
        <CardContent className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchFilter
              placeholder="Search tasks..."
              defaultValue={filters.query}
              onValueChange={(query) => setList({ ...list, query })}
            />
            <SelectFilter
              placeholder="Project"
              options={projectOptions}
              value={filters.projectId}
              onValueChange={(projectId) => setList({ ...list, projectId })}
            />
            <ComboboxFilter
              multiple
              trigger="popup"
              placeholder="Status"
              searchPlaceholder="Search status..."
              options={statusOptions}
              value={filters.statuses}
              onValueChange={(statuses) => setList({ ...list, statuses })}
            />
            {filtered && (
              <ResetFiltersButton
                onClick={() => setList({ ...list, ...noFilters })}
              />
            )}
            <div className="ms-auto flex flex-wrap items-center gap-2">
              {view === "table" && (
                <SelectFilter
                  placeholder="Group by"
                  clearable={false}
                  options={groupOptions}
                  value={groupBy}
                  onValueChange={(value) =>
                    setList({
                      ...list,
                      groupBy: value === "project" ? "project" : "status",
                    })
                  }
                />
              )}
              <ToggleGroup
                aria-label="View"
                variant="outline"
                spacing={0}
                value={[view]}
                onValueChange={(values) =>
                  setList({
                    ...list,
                    view: oneOf(values[0] ?? null, myTaskViews) ?? view,
                  })
                }
              >
                <ToggleGroupItem value="table">
                  <Table2Icon data-icon="inline-start" />
                  Table
                </ToggleGroupItem>
                <ToggleGroupItem value="calendar">
                  <CalendarDaysIcon data-icon="inline-start" />
                  Calendar
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          {view === "table" ? (
            <MyTaskTable
              tasks={visible}
              groupBy={groupBy}
              filtered={filtered}
              today={today}
              onOpen={setOpenId}
              onStatusChange={changeStatus}
              onDelete={deleteTask}
            />
          ) : (
            <MyTaskCalendar
              tasks={visible}
              onOpen={setOpenId}
              onStatusChange={changeStatus}
            />
          )}
        </CardContent>
      </Card>
      <MyTaskDetailSheet
        task={tasks.find((task) => task.id === shownId)}
        open={openId !== null}
        today={today}
        onOpenChange={(open) => {
          if (!open) setOpenId(null);
        }}
        onStatusChange={changeStatus}
        onDelete={deleteTask}
        onToggleItem={(task, itemId) =>
          update(toggleChecklistItem(task, itemId))
        }
      />
    </AppBody>
  );
}
