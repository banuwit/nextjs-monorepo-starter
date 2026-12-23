import type { BadgeTone } from "@/components/status-badge";

import type { TaskPageProject } from "../types/project";
import { formatTaskDate } from "./task-options";

/** Project statuses in workflow order. */
export const projectStatuses: {
  value: TaskPageProject["status"];
  label: string;
  tone: BadgeTone;
}[] = [
  { value: "planned", label: "Planned", tone: "slate" },
  { value: "active", label: "Active", tone: "blue" },
  { value: "on-hold", label: "On hold", tone: "amber" },
  { value: "completed", label: "Completed", tone: "emerald" },
];

export const projectStatusOf = (project: TaskPageProject) =>
  projectStatuses.find((status) => status.value === project.status)!;

export const projectPeriod = (project: TaskPageProject) =>
  `${formatTaskDate(project.startDate)} - ${formatTaskDate(project.dueDate)}`;
