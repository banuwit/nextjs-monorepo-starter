import Link from "next/link";
import { CalendarDaysIcon } from "lucide-react";

import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressLabel } from "@/components/ui/progress";

import type { TaskPageProject } from "../types/project";
import { projectPeriod, projectStatusOf } from "../utils/project-status";

/** One card per project; a click anywhere on it opens the project's tasks. */
export function ProjectCards({ projects }: { projects: TaskPageProject[] }) {
  return (
    <ul
      aria-label="Projects"
      className="grid grid-cols-1 gap-4 @2xl/main:grid-cols-2 @5xl/main:grid-cols-4"
    >
      {projects.map((project) => {
        const status = projectStatusOf(project);
        return (
          <li key={project.id} className="grid">
            <Card className="relative min-w-0 focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
              {/* `minmax(0, 1fr)`: a long name would otherwise push the badge out of the card. */}
              <CardHeader className="grid-cols-[minmax(0,1fr)] gap-3">
                <div className="flex items-center justify-between gap-2">
                  <CardDescription className="truncate">
                    {project.client || "No client"}
                  </CardDescription>
                  <StatusBadge tone={status.tone} className="shrink-0">
                    {status.label}
                  </StatusBadge>
                </div>
                <CardTitle>
                  <h2>
                    {/* The ::after layer stretches the link over the whole card. */}
                    <Link
                      href={`/task/${project.id}`}
                      className="[overflow-wrap:anywhere] outline-none after:absolute after:inset-0"
                    >
                      {project.name}
                    </Link>
                  </h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-5">
                <Progress
                  value={project.progress}
                  className="mt-auto justify-between gap-2"
                >
                  <ProgressLabel className="text-xs font-normal text-muted-foreground">
                    Progress
                  </ProgressLabel>
                  <span className="text-xs font-medium tabular-nums">
                    {project.progress}%
                  </span>
                </Progress>
                <div className="flex min-w-0 items-center gap-2">
                  <PersonAvatar name={project.owner} size="lg" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm leading-tight font-medium">
                      {project.owner}
                    </span>
                    <span className="text-xs leading-tight text-muted-foreground">
                      Project owner
                    </span>
                  </span>
                </div>
              </CardContent>
              <CardFooter className="gap-1.5 text-xs text-muted-foreground">
                <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
                {projectPeriod(project)}
              </CardFooter>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
