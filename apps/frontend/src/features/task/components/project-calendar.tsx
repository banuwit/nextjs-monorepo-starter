"use client";

import { useMemo } from "react";
import Link from "next/link";
import { KanbanIcon } from "lucide-react";

import {
  ScheduleCalendar,
  ScheduleDetail,
} from "@/components/calendar/schedule-calendar";
import { eventColorForTone } from "@/components/calendar/schedule-events";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";

import type { TaskPageProject } from "../types/project";
import { projectPeriod, projectStatusOf } from "../utils/project-status";

function ProjectStatusBadge({ project }: { project: TaskPageProject }) {
  const { tone, label } = projectStatusOf(project);
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

/** Projects on a calendar, each spanning its start to due date; read-only. */
export function ProjectCalendar({ projects }: { projects: TaskPageProject[] }) {
  const events = useMemo(
    () =>
      projects.map((project) => ({
        id: project.id,
        title: project.name,
        start: project.startDate,
        end: project.dueDate,
        color: eventColorForTone(projectStatusOf(project).tone),
        data: project,
      })),
    [projects],
  );

  return (
    <ScheduleCalendar
      label="Project calendar"
      events={events}
      noun={["project", "projects"]}
      footnote="Projects span their start to due date."
      renderAgendaMeta={({ data }) => <ProjectStatusBadge project={data} />}
      renderDetails={({ data: project }) => (
        <>
          <div className="flex flex-col gap-2">
            <ScheduleDetail label="Status">
              <ProjectStatusBadge project={project} />
            </ScheduleDetail>
            <ScheduleDetail label="Period">
              {projectPeriod(project)}
            </ScheduleDetail>
            <ScheduleDetail label="Client">
              {project.client || "—"}
            </ScheduleDetail>
            <ScheduleDetail label="Owner">{project.owner}</ScheduleDetail>
            <ScheduleDetail label="Progress">
              <span className="tabular-nums">{project.progress}%</span>
            </ScheduleDetail>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            nativeButton={false}
            render={<Link href={`/task/${project.id}`} />}
          >
            <KanbanIcon data-icon="inline-start" />
            Open tasks
          </Button>
        </>
      )}
    />
  );
}
