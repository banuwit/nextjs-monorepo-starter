import type { BadgeTone } from "@/components/status-badge";

import type { MyProject, MyTask, MyTaskStatus } from "../types/dashboard";
import { daysBetween } from "./format";

/** Open tasks due from today up to this many days ahead count as "due soon". */
export const DUE_SOON_DAYS = 7;

export const taskStatuses: Record<
  MyTaskStatus,
  { label: string; tone: BadgeTone }
> = {
  "not-started": { label: "Not started", tone: "slate" },
  "to-do": { label: "To do", tone: "blue" },
  "in-progress": { label: "In progress", tone: "violet" },
  "in-review": { label: "In review", tone: "amber" },
  done: { label: "Done", tone: "emerald" },
  cancel: { label: "Cancel", tone: "rose" },
};

export const projectStatuses: Record<
  MyProject["status"],
  { label: string; tone: BadgeTone }
> = {
  planned: { label: "Planned", tone: "slate" },
  active: { label: "Active", tone: "blue" },
  "on-hold": { label: "On hold", tone: "amber" },
};

/** Nearest due date first; items without one last. */
export const byDueDate = (a: { dueDate: string }, b: { dueDate: string }) =>
  (a.dueDate || "9999").localeCompare(b.dueDate || "9999");

/** Splits tasks by urgency, each list with the most urgent first. Cancelled tasks do not count. */
export function summarizeMyTasks(tasks: readonly MyTask[], today: string) {
  const counted = tasks.filter((task) => task.status !== "cancel");
  const open = counted.filter((task) => task.status !== "done").sort(byDueDate);
  const daysLeft = (task: MyTask) => daysBetween(today, task.dueDate);
  return {
    open,
    overdue: open.filter((task) => task.dueDate && daysLeft(task) < 0),
    soon: open.filter(
      (task) =>
        task.dueDate && daysLeft(task) >= 0 && daysLeft(task) <= DUE_SOON_DAYS,
    ),
    done: counted.length - open.length,
    total: counted.length,
  };
}

/** "today", "tomorrow", "in 3 days", or "2 days late". */
export function relativeDue(days: number) {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days > 0) return `in ${days} days`;
  return `${-days} ${days === -1 ? "day" : "days"} late`;
}

export function greetingFor(hour: number) {
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
