"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { enGB } from "date-fns/locale";

import { StatusBadge } from "@/components/status-badge";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { MyTask } from "../types/dashboard";
import { formatShortDate } from "../utils/format";
import { taskStatuses } from "../utils/my-dashboard";

// Dot under the day number; sits above the day button (z-10).
const dot =
  "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:z-20 after:size-1.5 after:-translate-x-1/2 after:rounded-full";

/** Month with a dot on each day one of your open tasks is due; picking a day lists them. */
export function DeadlineCalendar({
  today,
  tasks,
}: {
  today: string;
  /** Open tasks only. */
  tasks: MyTask[];
}) {
  const todayIso = today.slice(0, 10);
  const [selected, setSelected] = useState<Date | undefined>(() =>
    parseISO(todayIso),
  );
  const iso = selected && format(selected, "yyyy-MM-dd");
  const due = tasks.filter((task) => task.dueDate === iso);
  const dates = tasks.flatMap((task) => task.dueDate || []);

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Deadlines</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={setSelected}
          defaultMonth={selected}
          today={parseISO(todayIso)}
          fixedWeeks
          locale={enGB}
          className="w-full p-0"
          modifiers={{
            late: dates
              .filter((date) => date < todayIso)
              .map((d) => parseISO(d)),
            due: dates
              .filter((date) => date >= todayIso)
              .map((d) => parseISO(d)),
          }}
          modifiersClassNames={{
            late: `${dot} after:bg-destructive`,
            due: `${dot} after:bg-primary`,
          }}
        />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            Due
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-destructive" aria-hidden />
            Overdue
          </span>
        </div>
        {iso && (
          <section
            aria-live="polite"
            className="flex flex-col gap-2 border-t pt-3"
          >
            <h3 className="text-sm font-medium">Due {formatShortDate(iso)}</h3>
            {due.length ? (
              <ul className="flex flex-col gap-2">
                {due.map((task) => (
                  <li key={task.id} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm" title={task.title}>
                        {task.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {task.projectName}
                      </p>
                    </div>
                    <StatusBadge
                      tone={taskStatuses[task.status].tone}
                      className="shrink-0"
                    >
                      {taskStatuses[task.status].label}
                    </StatusBadge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                None of your tasks is due on this day.
              </p>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  );
}
