"use client";

import { useMemo } from "react";
import Link from "next/link";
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

import type { TaskPageProject } from "../types/project";
import { projectPeriod, projectStatuses } from "../utils/project-status";

/** Read-only timeline: one section per status, one bar per project. A project name opens its tasks. */
export function ProjectGantt({ projects }: { projects: TaskPageProject[] }) {
  const cardRef = useFillViewport<HTMLDivElement>({ minHeight: 480, gap: 32 });
  const { events, resources, columns } = useMemo(() => {
    const byId = new Map(projects.map((project) => [project.id, project]));
    const resources: GanttResource[] = [];
    const events: GanttEvent<TaskPageProject>[] = [];
    for (const { value, label, tone } of projectStatuses) {
      const group = projects
        .filter((project) => project.status === value)
        .sort((a, b) => a.startDate.localeCompare(b.startDate));
      if (!group.length) continue;
      resources.push({
        id: `status:${value}`,
        title: label,
        children: group.map(({ id, name }) => ({ id, title: name })),
      });
      for (const project of group)
        events.push({
          id: `bar-${project.id}`,
          title: project.name,
          start: parseISO(project.startDate),
          // `end` is exclusive, so add a day to keep the due date inside the bar.
          end: addDays(parseISO(project.dueDate), 1),
          allDay: true,
          color: eventColorForTone(tone),
          resourceId: project.id,
          data: project,
        });
    }
    const columns: GanttColumn[] = [
      {
        id: "progress",
        title: "Progress",
        width: 96,
        render: ({ resource, isGroup }) =>
          isGroup ? null : (
            <span className="tabular-nums">
              {byId.get(resource.id)?.progress ?? 0}%
            </span>
          ),
      },
    ];
    return { events, resources, columns };
  }, [projects]);

  return (
    <div ref={cardRef} className="w-full min-w-0 overflow-hidden">
      <Gantt
        events={events}
        resources={resources}
        defaultScale="month"
        // This date is the left edge: capped at the last start, so a bar is always in view.
        defaultDate={openingDate(
          events.map(({ start }) => ({ start, end: start })),
        )}
        defaultInteractions={{ drag: false, resize: false, selectSlot: false }}
        rowCheckboxes={false}
        renderEvent={({ occurrence }) => {
          const project = occurrence.event.data as TaskPageProject | undefined;
          return project ? (
            <span className="truncate text-xs font-medium tabular-nums">
              {projectPeriod(project)}
            </span>
          ) : null;
        }}
        renderResourceLabel={({ resource, isGroup }) =>
          isGroup ? (
            <>
              <span className="truncate">{resource.title}</span>
              <Badge
                variant="outline"
                className="ms-2 shrink-0 bg-background tabular-nums text-foreground"
                aria-label={`${resource.children?.length ?? 0} projects`}
              >
                {resource.children?.length ?? 0}
              </Badge>
            </>
          ) : (
            <Link
              href={`/task/${resource.id}`}
              className="min-w-0 flex-1 truncate rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {resource.title}
            </Link>
          )
        }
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
