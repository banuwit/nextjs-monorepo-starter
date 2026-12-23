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
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import type { MyProject } from "../types/dashboard";
import { daysBetween, formatShortDate } from "../utils/format";
import { projectStatuses, relativeDue } from "../utils/my-dashboard";

/** Projects you are a member of that are not completed; a name opens its board. */
export function MyProjects({
  today,
  projects,
}: {
  today: string;
  projects: MyProject[];
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>My projects</CardTitle>
        <CardDescription>
          Running projects you are a member of, the nearest due date first
        </CardDescription>
        <CardAction>
          <Link
            href="/project"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            All projects
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {projects.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {projects.map((project) => {
              const days = daysBetween(today, project.dueDate);
              const { tone, label } = projectStatuses[project.status];
              return (
                <li
                  key={project.id}
                  className="flex min-w-0 flex-col gap-3 rounded-lg border p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/task/${project.id}`}
                        title={project.name}
                        className="block truncate rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {project.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {project.client}
                      </p>
                    </div>
                    <StatusBadge tone={tone} className="shrink-0">
                      {label}
                    </StatusBadge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress
                      value={project.progress}
                      aria-label={`${project.name} progress`}
                      className="flex-1"
                    />
                    <span className="text-xs font-medium tabular-nums">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 text-xs text-muted-foreground tabular-nums">
                    <span>
                      {project.openTasks} of {project.totalTasks} tasks open
                    </span>
                    <span className={cn(days < 0 && "text-destructive")}>
                      <time dateTime={project.dueDate}>
                        Due {formatShortDate(project.dueDate)}
                      </time>{" "}
                      ({relativeDue(days)})
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            You are not a member of any running project.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
