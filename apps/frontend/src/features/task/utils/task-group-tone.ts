import type { BadgeTone } from "@/components/status-badge";

import type { ColumnId, TaskScope } from "../types/task";
import { scopeTones, statusTones } from "./task-options";
import type { GroupField } from "./task-table";

// Full class names so Tailwind keeps them; same palette as `StatusBadge`.
const sectionTones: Record<BadgeTone, string> = {
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  orange:
    "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  slate: "bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300",
};

/** Band color of a group row, shared by the table sections and the Gantt groups. */
export function groupToneClass(field: GroupField, key: string) {
  if (field === "scope") return sectionTones[scopeTones[key as TaskScope]];
  if (field === "columnId") return sectionTones[statusTones[key as ColumnId]];
  return "bg-muted/60 text-foreground";
}
