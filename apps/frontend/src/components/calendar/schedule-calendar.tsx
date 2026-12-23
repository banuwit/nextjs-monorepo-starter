"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useCalendarController } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import listPlugin from "@fullcalendar/react/list";
import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { EventCalendarViews } from "./event-calendar-views";
import {
  countEventsInRange,
  exclusiveEnd,
  openingDate,
  type ScheduleEvent,
} from "./schedule-events";
import "./schedule-calendar.css";

const views = [
  { value: "dayGridMonth", label: "Month" },
  { value: "dayGridWeek", label: "Week" },
  { value: "listMonth", label: "Agenda" },
];
const plugins = [dayGridPlugin, listPlugin];

export type ScheduleCalendarProps<T> = {
  /** Accessible name of the calendar region, e.g. "Task calendar". */
  label: string;
  events: ScheduleEvent<T>[];
  /** Singular and plural noun for the count under the calendar, e.g. `["task", "tasks"]`. */
  noun: readonly [string, string];
  /** Body of the popover shown on hover or click; `close` closes it (e.g. before opening a sheet). */
  renderDetails: (event: ScheduleEvent<T>, close: () => void) => ReactNode;
  /** Short text after the title in the Agenda view, e.g. the status. */
  renderAgendaMeta?: (event: ScheduleEvent<T>) => ReactNode;
  /** Note under the calendar next to the count, e.g. how many records have no dates. */
  footnote?: ReactNode;
  /** CSS height of the Agenda list; Month and Week grow to fit all their weeks, with no scrollbar. */
  height?: string;
  className?: string;
};

const subscribe = () => () => {};

/**
 * All-day schedule (Month, Week, Agenda) built on the shared FullCalendar styling. Records span
 * their inclusive start and end dates; read-only, details open in a popover. Browser-only: the
 * server and hydration render a placeholder.
 */
export function ScheduleCalendar<T>(props: ScheduleCalendarProps<T>) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return ready ? (
    <ScheduleCalendarContent {...props} />
  ) : (
    <p role="status" className="min-h-96 p-4 text-sm text-muted-foreground">
      Loading calendar…
    </p>
  );
}

function ScheduleCalendarContent<T>({
  label,
  events,
  noun,
  renderDetails,
  renderAgendaMeta,
  footnote,
  height = "max(34rem, calc(100svh - 18rem))",
  className,
}: ScheduleCalendarProps<T>) {
  const controller = useCalendarController();
  const [initialDate] = useState(() => openingDate(events));
  const [range, setRange] = useState<{
    title: string;
    start: Date;
    end: Date;
  } | null>(null);
  const activeView = controller.view?.type ?? "dayGridMonth";
  const count = range ? countEventsInRange(events, range.start, range.end) : 0;
  const inputs = useMemo(
    () =>
      events.map((event) => ({
        id: event.id,
        title: event.title,
        start: event.start.slice(0, 10),
        end: exclusiveEnd(event.end),
        allDay: true,
        color: event.color,
        extendedProps: { item: event },
      })),
    [events],
  );

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <section
        aria-label={label}
        className="flex min-w-0 flex-col overflow-hidden rounded-md border bg-background"
      >
        <div className="flex flex-wrap items-center gap-1 border-b p-2 sm:gap-2">
          <Button variant="ghost" onClick={() => controller.today()}>
            Today
          </Button>
          <Select
            value={activeView}
            items={views}
            onValueChange={(value) => {
              if (value) controller.changeView(value);
            }}
          >
            <SelectTrigger
              aria-label="Calendar view"
              className="w-28 border-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start" alignItemWithTrigger={false}>
              <SelectGroup>
                {views.map((view) => (
                  <SelectItem key={view.value} value={view.value}>
                    {view.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <div
            role="group"
            aria-label="Calendar navigation"
            className="flex items-center"
          >
            <Button
              size="icon"
              variant="ghost"
              aria-label="Previous period"
              onClick={() => controller.prev()}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Next period"
              onClick={() => controller.next()}
            >
              <ChevronRightIcon />
            </Button>
          </div>
          <p aria-live="polite" className="px-2 text-sm font-semibold">
            {range?.title ?? format(initialDate, "MMMM yyyy")}
          </p>
        </div>
        <div className="min-w-0 overflow-x-auto">
          <div className={cn(activeView !== "listMonth" && "min-w-180")}>
            <EventCalendarViews
              controller={controller}
              initialView="dayGridMonth"
              initialDate={initialDate}
              plugins={plugins}
              events={inputs}
              height={activeView === "listMonth" ? height : "auto"}
              firstDay={1}
              eventDisplay="block"
              eventInteractive={false}
              eventContent={(info) => {
                const item = info.event.extendedProps.item as ScheduleEvent<T>;
                return (
                  <ScheduleEventCard
                    item={item}
                    agenda={info.view.type === "listMonth"}
                    renderDetails={renderDetails}
                    renderAgendaMeta={renderAgendaMeta}
                  />
                );
              }}
              blockEventClass="overflow-hidden border border-[color-mix(in_oklab,var(--fc-event-color)_30%,var(--border))] bg-[color-mix(in_oklab,var(--fc-event-color)_12%,var(--background))] hover:bg-[color-mix(in_oklab,var(--fc-event-color)_20%,var(--background))]"
              blockEventInnerClass="h-full min-w-0"
              rowEventInnerClass="min-w-0"
              dayHeaderFormat={{ weekday: "short" }}
              popoverCloseContent={() => (
                <XIcon className="size-5 text-muted-foreground" />
              )}
              views={{
                dayGrid: {
                  rowEventClass: "mx-1 mb-1 rounded-md",
                  rowEventInnerClass: "min-w-0",
                },
                dayGridMonth: {
                  dayMaxEvents: 3,
                  dayCellClass: (info) =>
                    cn(
                      "min-h-28 border",
                      info.isMajor && "border-foreground/20",
                    ),
                },
                dayGridWeek: {
                  dayMaxEvents: false,
                  dayCellClass: (info) =>
                    cn(
                      "min-h-64 border",
                      info.isMajor && "border-foreground/20",
                    ),
                  dayHeaderFormat: { weekday: "short", day: "numeric" },
                },
                list: {
                  noEventsContent: () => <>Nothing scheduled this month.</>,
                },
              }}
              datesSet={(info) =>
                setRange({
                  title: info.view.title,
                  start: info.start,
                  end: info.end,
                })
              }
            />
          </div>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>{footnote}</p>
        <p role="status">
          {count} {count === 1 ? noun[0] : noun[1]} in this view
        </p>
      </div>
    </div>
  );
}

function ScheduleEventCard<T>({
  item,
  agenda,
  renderDetails,
  renderAgendaMeta,
}: {
  item: ScheduleEvent<T>;
  agenda: boolean;
  renderDetails: ScheduleCalendarProps<T>["renderDetails"];
  renderAgendaMeta?: ScheduleCalendarProps<T>["renderAgendaMeta"];
}) {
  const [open, setOpen] = useState(false);
  const style = { "--event-accent": item.color } as CSSProperties;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<button type="button" className="schedule-event-card" />}
        openOnHover
        delay={350}
        style={style}
        aria-label={item.title}
      >
        <span className="schedule-event-dot" aria-hidden="true" />
        <span className="truncate font-medium">{item.title}</span>
        {agenda && renderAgendaMeta ? (
          <span className="ms-auto shrink-0 text-muted-foreground">
            {renderAgendaMeta(item)}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[26rem] max-w-[calc(100vw-2rem)] gap-3"
      >
        <PopoverHeader>
          <PopoverTitle>{item.title}</PopoverTitle>
        </PopoverHeader>
        {renderDetails(item, () => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
}

/** One "label: value" line in an event popover. */
export function ScheduleDetail({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
