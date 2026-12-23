import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { myDashboardData } from "@/mocks/dashboard-my.mock";
import { profile } from "@/mocks/profile.mock";

import { daysBetween, formatLongDate } from "../utils/format";
import {
  byDueDate,
  DUE_SOON_DAYS,
  greetingFor,
  relativeDue,
  summarizeMyTasks,
} from "../utils/my-dashboard";
import { DeadlineCalendar } from "./deadline-calendar";
import { KpiStrip } from "./kpi-strip";
import { MyProjects } from "./my-projects";
import { MyTasks } from "./my-tasks";

export function MyDashboardPage({
  today,
  hour,
}: {
  today: string;
  hour: number;
}) {
  const { tasks, projects } = myDashboardData(today);
  const { open, overdue, soon, done, total } = summarizeMyTasks(tasks, today);
  const [oldest] = overdue;
  const [next] = soon;

  return (
    <AppBody>
      <PageHeading
        title={`${greetingFor(hour)}, ${profile.name.split(" ")[0]}`}
        currentPage="My Dashboard"
        description={formatLongDate(today)}
      />
      <KpiStrip
        label="Your work at a glance"
        items={[
          {
            label: "Open tasks",
            value: String(open.length),
            context: `Assigned to you in ${new Set(open.map((task) => task.projectId)).size} projects`,
          },
          {
            label: "Overdue",
            value: String(overdue.length),
            context: oldest
              ? `Oldest is ${relativeDue(daysBetween(today, oldest.dueDate))}`
              : "Nothing is late",
          },
          {
            label: `Due in ${DUE_SOON_DAYS} days`,
            value: String(soon.length),
            context: next
              ? `Next is due ${relativeDue(daysBetween(today, next.dueDate))}`
              : "Nothing coming up",
          },
          {
            label: "Tasks done",
            value: `${done} / ${total}`,
            context: total
              ? `${Math.round((done / total) * 100)}% of your tasks`
              : "No tasks yet",
          },
        ]}
      />
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <MyTasks today={today} tasks={{ overdue, soon, open }} />
          <MyProjects today={today} projects={[...projects].sort(byDueDate)} />
        </div>
        <aside aria-label="Deadlines" className="min-w-0">
          <DeadlineCalendar today={today} tasks={open} />
        </aside>
      </div>
    </AppBody>
  );
}
