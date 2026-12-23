"use client";

import { PanelRightIcon } from "lucide-react";
import { useMemo } from "react";

import {
  ScheduleCalendar,
  ScheduleDetail,
} from "@/components/calendar/schedule-calendar";
import {
  eventColorForTone,
  isSchedulable,
} from "@/components/calendar/schedule-events";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";

import type { MyTask } from "../types/my-task";
import { formatDate, taskStatuses } from "../utils/my-task";
import { MyTaskStatusSelect, type StatusChange } from "./my-task-status-select";

/** Tasks from their start to their due date. */
export function MyTaskCalendar({
  tasks,
  onOpen,
  onStatusChange,
}: {
  tasks: MyTask[];
  onOpen: (id: string) => void;
  onStatusChange: StatusChange;
}) {
  const events = useMemo(
    () =>
      tasks
        .filter((task) => isSchedulable(task.startDate, task.dueDate))
        .map((task) => ({
          id: task.id,
          title: task.title,
          start: task.startDate,
          end: task.dueDate,
          color: eventColorForTone(taskStatuses[task.status].tone),
          data: task,
        })),
    [tasks],
  );
  const unscheduled = tasks.length - events.length;

  return (
    <ScheduleCalendar
      label="My task calendar"
      events={events}
      noun={["task", "tasks"]}
      footnote={
        unscheduled
          ? `Not shown: ${unscheduled} without a start and due date.`
          : "Tasks span their start to due date."
      }
      renderAgendaMeta={({ data }) => (
        <StatusBadge tone={taskStatuses[data.status].tone}>
          {taskStatuses[data.status].label}
        </StatusBadge>
      )}
      renderDetails={({ data: task }, close) => (
        <>
          <div className="flex flex-col gap-2">
            <ScheduleDetail label="Project">{task.projectName}</ScheduleDetail>
            <ScheduleDetail label="Schedule">
              {formatDate(task.startDate)} – {formatDate(task.dueDate)}
            </ScheduleDetail>
            <ScheduleDetail label="Status">
              <MyTaskStatusSelect task={task} onChange={onStatusChange} />
            </ScheduleDetail>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              close();
              onOpen(task.id);
            }}
          >
            <PanelRightIcon data-icon="inline-start" />
            Open details
          </Button>
        </>
      )}
    />
  );
}
