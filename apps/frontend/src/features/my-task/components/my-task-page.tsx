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

import { useTaskParam } from "../hooks/use-task-param";
import type { MyTask, MyTaskGroup } from "../types/my-task";
import {
  filterMyTasks,
  noFilters,
  statusOptions,
  taskStatuses,
  toggleChecklistItem,
} from "../utils/my-task";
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
  const [filters, setFilters] = useState(noFilters);
  const [resets, setResets] = useState(0);
  const [view, setView] = useState("table");
  const [groupBy, setGroupBy] = useState<MyTaskGroup>("status");
  const [detail, setDetail] = useState({ id: "", open: false });
  const openDetail = (id: string) => setDetail({ id, open: true });
  useTaskParam(openDetail);

  const visible = filterMyTasks(tasks, filters);
  const filtered =
    !!filters.query.trim() || !!filters.projectId || !!filters.statuses.length;
  const projectOptions = [
    ...new Map(tasks.map((task) => [task.projectId, task.projectName])),
  ].map(([value, label]) => ({ value, label }));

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

  return (
    <AppBody>
      <PageHeading title="My Task" currentPage="My Task" />
      <Card className="min-w-0">
        <CardContent className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchFilter
              key={resets}
              placeholder="Search tasks..."
              onValueChange={(query) =>
                setFilters((current) => ({ ...current, query }))
              }
            />
            <SelectFilter
              placeholder="Project"
              options={projectOptions}
              value={filters.projectId}
              onValueChange={(projectId) =>
                setFilters((current) => ({ ...current, projectId }))
              }
            />
            <ComboboxFilter
              multiple
              trigger="popup"
              placeholder="Status"
              searchPlaceholder="Search status..."
              options={statusOptions}
              value={filters.statuses}
              onValueChange={(statuses) =>
                setFilters((current) => ({ ...current, statuses }))
              }
            />
            {filtered && (
              <ResetFiltersButton
                onClick={() => {
                  setFilters(noFilters);
                  setResets((count) => count + 1);
                }}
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
                    setGroupBy(value === "project" ? "project" : "status")
                  }
                />
              )}
              <ToggleGroup
                aria-label="View"
                variant="outline"
                spacing={0}
                value={[view]}
                onValueChange={(values) => {
                  if (values[0]) setView(values[0]);
                }}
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
              onOpen={openDetail}
              onStatusChange={changeStatus}
            />
          ) : (
            <MyTaskCalendar
              tasks={visible}
              onOpen={openDetail}
              onStatusChange={changeStatus}
            />
          )}
        </CardContent>
      </Card>
      <MyTaskDetailSheet
        task={tasks.find((task) => task.id === detail.id)}
        open={detail.open}
        today={today}
        onOpenChange={(open) => setDetail((current) => ({ ...current, open }))}
        onStatusChange={changeStatus}
        onToggleItem={(task, itemId) =>
          update(toggleChecklistItem(task, itemId))
        }
      />
    </AppBody>
  );
}
