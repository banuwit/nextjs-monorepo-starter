"use client";

import { useState } from "react";
import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import type { MyTask } from "../types/dashboard";
import { daysBetween, formatShortDate } from "../utils/format";
import {
  DUE_SOON_DAYS,
  relativeDue,
  taskStatuses,
} from "../utils/my-dashboard";

/** Rows per view; the rest are on the My Task page. */
const LIMIT = 8;

const views = [
  { value: "overdue", label: "Overdue", empty: "Nothing is overdue." },
  {
    value: "soon",
    label: `Next ${DUE_SOON_DAYS} days`,
    empty: `No open task is due in the next ${DUE_SOON_DAYS} days.`,
  },
  { value: "open", label: "All open", empty: "You have no open tasks." },
] as const;
type View = (typeof views)[number]["value"];

/** Your open tasks by urgency; a title opens its details on My Task. */
export function MyTasks({
  today,
  tasks,
}: {
  today: string;
  tasks: Record<View, MyTask[]>;
}) {
  // Start where attention is needed.
  const [view, setView] = useState<View>(
    () => views.find(({ value }) => tasks[value].length)?.value ?? "open",
  );
  const rows = tasks[view];

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>My tasks</CardTitle>
        <CardDescription>
          Open tasks assigned to you, the most urgent first
        </CardDescription>
        <CardAction>
          <Link
            href="/my-task"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            All tasks
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ToggleGroup
          aria-label="Show tasks"
          variant="outline"
          size="sm"
          spacing={0}
          className="self-start"
          value={[view]}
          onValueChange={(values) => {
            const next = views.find((item) => item.value === values[0]);
            if (next) setView(next.value);
          }}
        >
          {views.map((item) => (
            <ToggleGroupItem key={item.value} value={item.value}>
              {item.label}
              <span className="ml-1 tabular-nums">
                {tasks[item.value].length}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {rows.length ? (
          <ul className="flex flex-col divide-y">
            {rows.slice(0, LIMIT).map((task) => {
              const days = task.dueDate ? daysBetween(today, task.dueDate) : 0;
              const { tone, label } = taskStatuses[task.status];
              return (
                <li key={task.id} className="flex items-center gap-3 py-2.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link
                      href={`/my-task?task=${task.id}`}
                      title={task.title}
                      className="truncate rounded-sm text-sm font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {task.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {task.projectName}
                    </p>
                  </div>
                  <StatusBadge
                    tone={tone}
                    className="hidden shrink-0 sm:inline-flex"
                  >
                    {label}
                  </StatusBadge>
                  <p
                    className={cn(
                      "w-24 shrink-0 text-right text-xs tabular-nums",
                      days < 0 ? "text-destructive" : "text-muted-foreground",
                    )}
                  >
                    {task.dueDate ? (
                      <>
                        <time dateTime={task.dueDate} className="block">
                          {formatShortDate(task.dueDate)}
                        </time>
                        {relativeDue(days)}
                      </>
                    ) : (
                      "No due date"
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {views.find((item) => item.value === view)?.empty}
          </p>
        )}
        {rows.length > LIMIT && (
          <p className="text-xs text-muted-foreground">
            Showing {LIMIT} of {rows.length}.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
