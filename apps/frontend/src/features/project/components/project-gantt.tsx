"use client";

import { useMemo } from "react";
import { addDays, parseISO } from "date-fns";

import {
  eventColorForTone,
  openingDate,
} from "@/components/calendar/schedule-events";
import { Gantt, type GanttColumn } from "@/components/gantt/gantt";
import { GanttNav } from "@/components/gantt/gantt-nav";
import type { GanttEvent, GanttResource } from "@/components/gantt/gantt-types";
import { GanttView } from "@/components/gantt/gantt-view";
import { Badge } from "@/components/ui/badge";
import { useFillViewport } from "@/hooks/use-fill-viewport";
import type { Project } from "../types/project";
import {
  formatProjectPeriod,
  groupProjectsByStatus,
  projectStatuses,
  projectStatusTones,
} from "../utils/project";

/** Linimasa hanya baca: satu kelompok per status, satu batang per project. */
export function ProjectGantt({
  projects,
  onView,
}: {
  projects: Project[];
  onView: (project: Project) => void;
}) {
  const ref = useFillViewport<HTMLDivElement>({ minHeight: 480, gap: 48 });
  const { events, resources, columns, byId } = useMemo(() => {
    const byId = new Map(projects.map((project) => [project.id, project]));
    const resources: GanttResource[] = groupProjectsByStatus(projects).map(
      ({ status, projects }) => ({
        id: `status:${status}`,
        title: projectStatuses[status],
        children: projects.map(({ id, name }) => ({ id, title: name })),
      }),
    );
    const events: GanttEvent<Project>[] = projects.map((project) => ({
      id: `bar-${project.id}`,
      title: project.name,
      start: parseISO(project.startDate),
      // `end` eksklusif: ditambah sehari agar tenggat ikut di dalam batang.
      end: addDays(parseISO(project.dueDate), 1),
      allDay: true,
      color: eventColorForTone(projectStatusTones[project.status]),
      resourceId: project.id,
      data: project,
    }));
    const columns: GanttColumn[] = [
      {
        id: "progress",
        title: "Progres",
        width: 96,
        render: ({ resource, isGroup }) =>
          isGroup ? null : (
            <span className="tabular-nums">
              {byId.get(resource.id)?.progress ?? 0}%
            </span>
          ),
      },
    ];
    return { events, resources, columns, byId };
  }, [projects]);

  return (
    <div ref={ref} className="w-full min-w-0 overflow-hidden">
      <Gantt
        events={events}
        resources={resources}
        defaultScale="month"
        // Tanggal ini jadi tepi kiri: dibatasi ke mulai terakhir agar batangnya tetap terlihat.
        defaultDate={openingDate(
          events.map(({ start }) => ({ start, end: start })),
        )}
        defaultInteractions={{ drag: false, resize: false, selectSlot: false }}
        rowCheckboxes={false}
        renderEvent={({ occurrence }) => {
          const project = occurrence.event.data as Project | undefined;
          return project ? (
            <span className="truncate text-xs font-medium tabular-nums">
              {formatProjectPeriod(project)}
            </span>
          ) : null;
        }}
        renderResourceLabel={({ resource, isGroup }) => {
          const project = byId.get(resource.id);
          return isGroup || !project ? (
            <>
              <span className="truncate">{resource.title}</span>
              <Badge
                variant="outline"
                className="ms-2 shrink-0 bg-background tabular-nums text-foreground"
                aria-label={`${resource.children?.length ?? 0} project`}
              >
                {resource.children?.length ?? 0}
              </Badge>
            </>
          ) : (
            <button
              type="button"
              className="min-w-0 flex-1 truncate rounded-sm text-start hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              onClick={() => onView(project)}
            >
              {resource.title}
            </button>
          );
        }}
        columns={columns}
        treePanel={{ width: 400, nameColumnWidth: 304 }}
        className="h-full w-full text-sm"
      >
        <GanttNav className="min-w-0 border-b-0" />
        <GanttView className="rounded-md border" />
      </Gantt>
    </div>
  );
}
