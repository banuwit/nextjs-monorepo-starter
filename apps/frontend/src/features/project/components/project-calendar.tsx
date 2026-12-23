"use client";

import { useMemo } from "react";
import { EyeIcon } from "lucide-react";

import {
  ScheduleCalendar,
  ScheduleDetail,
} from "@/components/calendar/schedule-calendar";
import { eventColorForTone } from "@/components/calendar/schedule-events";
import { Button } from "@/components/ui/button";
import type { Project } from "../types/project";
import { formatProjectPeriod, projectStatusTones } from "../utils/project";
import { ProjectProgress, ProjectStatus } from "./project-meta";

/** Project di kalender, dari tanggal mulai sampai tenggat; hanya baca. */
export function ProjectCalendar({
  projects,
  onView,
}: {
  projects: Project[];
  onView: (project: Project) => void;
}) {
  const events = useMemo(
    () =>
      projects.map((project) => ({
        id: project.id,
        title: project.name,
        start: project.startDate,
        end: project.dueDate,
        color: eventColorForTone(projectStatusTones[project.status]),
        data: project,
      })),
    [projects],
  );

  return (
    <ScheduleCalendar
      label="Kalender project"
      events={events}
      noun={["project", "project"]}
      footnote="Project tampil dari tanggal mulai sampai tenggat."
      renderAgendaMeta={({ data }) => <ProjectStatus status={data.status} />}
      renderDetails={({ data: project }, close) => (
        <>
          <div className="flex flex-col gap-2">
            <ScheduleDetail label="Status">
              <ProjectStatus status={project.status} />
            </ScheduleDetail>
            <ScheduleDetail label="Periode">
              {formatProjectPeriod(project)}
            </ScheduleDetail>
            <ScheduleDetail label="Klien">
              {project.client || "—"}
            </ScheduleDetail>
            <ScheduleDetail label="PIC">{project.owner}</ScheduleDetail>
            <ScheduleDetail label="Progres">
              <ProjectProgress project={project} />
            </ScheduleDetail>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              close();
              onView(project);
            }}
          >
            <EyeIcon data-icon="inline-start" />
            Lihat detail
          </Button>
        </>
      )}
    />
  );
}
