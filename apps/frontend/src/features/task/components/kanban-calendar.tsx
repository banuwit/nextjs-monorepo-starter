"use client";

import { useMemo } from "react";
import { format } from "date-fns";

import {
  ScheduleCalendar,
  ScheduleDetail,
} from "@/components/calendar/schedule-calendar";
import { eventColorForTone } from "@/components/calendar/schedule-events";
import { Progress } from "@/components/ui/progress";

import type { BoardState, ColumnId } from "../types/task";
import {
  groupByMilestone,
  type MilestoneGroup,
} from "../utils/milestone-schedule";
import { formatTaskDate } from "../utils/task-options";

const milestoneLabel = (name: string) => name || "No milestone";
const featureLabel = (name: string) => name || "No feature";

/** Milestones are blue (green when finished, red when late). */
function milestoneColor(group: MilestoneGroup) {
  if (group.total > 0 && group.done === group.total)
    return eventColorForTone("emerald");
  return eventColorForTone(group.overdue ? "rose" : "blue");
}

const percent = (done: number, total: number) =>
  total > 0 ? Math.round((done / total) * 100) : 0;

/** "3/8 · 38%" beside a progress bar. */
function ProgressLine({ done, total }: { done: number; total: number }) {
  const value = percent(done, total);
  return (
    <Progress value={value} className="flex-nowrap items-center gap-2">
      <span className="order-2 shrink-0 text-xs tabular-nums text-muted-foreground">
        {done}/{total} · {value}%
      </span>
    </Progress>
  );
}

/**
 * The project's milestones on a calendar. A milestone spans its tasks' start to due dates (hover or
 * click for its features and task progress). Read-only.
 */
export function KanbanCalendar({
  board,
  columnOrder,
}: {
  /** Tasks after the board's search and filters. */
  board: BoardState;
  columnOrder: ColumnId[];
}) {
  const { events, undated } = useMemo(() => {
    const tasks = columnOrder.flatMap((columnId) =>
      board[columnId].map((task) => ({ ...task, columnId })),
    );
    const { groups, undated } = groupByMilestone(
      tasks,
      format(new Date(), "yyyy-MM-dd"),
    );
    const events = groups.map((group) => ({
      id: group.name,
      title: milestoneLabel(group.name),
      start: group.start,
      end: group.end,
      color: milestoneColor(group),
      data: group,
    }));
    return { events, undated };
  }, [board, columnOrder]);

  return (
    <div className="min-w-0 px-(--card-spacing) pb-(--card-spacing)">
      <ScheduleCalendar
        label="Milestone calendar"
        events={events}
        noun={["milestone", "milestones"]}
        footnote={`Milestones span their tasks' start to due dates.${
          undated > 0
            ? ` ${undated} ${undated === 1 ? "milestone has" : "milestones have"} no dated task and ${undated === 1 ? "is" : "are"} not shown.`
            : ""
        }`}
        renderAgendaMeta={({ data }) => (
          <span className="tabular-nums">
            {data.done}/{data.total} tasks
          </span>
        )}
        renderDetails={({ data }) => <MilestoneDetails group={data} />}
      />
    </div>
  );
}

function MilestoneDetails({ group }: { group: MilestoneGroup }) {
  return (
    <>
      <div className="flex flex-col gap-2 text-sm">
        <ScheduleDetail label="Schedule">
          <span className="text-xs tabular-nums text-muted-foreground">
            {formatTaskDate(group.start)} - {formatTaskDate(group.end)}
            {group.overdue ? (
              <span className="font-medium text-destructive"> · Overdue</span>
            ) : null}
          </span>
        </ScheduleDetail>
        <ScheduleDetail label="Tasks">
          <ProgressLine done={group.done} total={group.total} />
        </ScheduleDetail>
      </div>
      <div className="flex flex-col gap-2 border-t pt-3">
        <p className="text-xs font-medium text-muted-foreground">
          Features ({group.features.length})
        </p>
        <ul className="flex max-h-64 flex-col gap-2.5 overflow-y-auto pe-1">
          {group.features.map((feature) => (
            <li key={feature.name} className="flex flex-col gap-1 text-sm">
              <span className="truncate">{featureLabel(feature.name)}</span>
              <ProgressLine done={feature.done} total={feature.total} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
