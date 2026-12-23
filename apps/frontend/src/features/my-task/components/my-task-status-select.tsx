"use client";

import { StatusBadge } from "@/components/status-badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { MyTask, MyTaskStatus } from "../types/my-task";
import { statusIds, taskStatuses } from "../utils/my-task";

export type StatusChange = (task: MyTask, status: MyTaskStatus) => void;

/** The one field of a task that can be edited here. */
export function MyTaskStatusSelect({
  task,
  onChange,
}: {
  task: MyTask;
  onChange: StatusChange;
}) {
  const { label, tone } = taskStatuses[task.status];
  return (
    <Select
      value={task.status}
      onValueChange={(status) => {
        if (status && status !== task.status) onChange(task, status);
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={`Status of ${task.title}`}
        className="w-36"
      >
        <SelectValue>
          {() => <StatusBadge tone={tone}>{label}</StatusBadge>}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        <SelectGroup>
          {statusIds.map((id) => (
            <SelectItem key={id} value={id}>
              <StatusBadge tone={taskStatuses[id].tone}>
                {taskStatuses[id].label}
              </StatusBadge>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
