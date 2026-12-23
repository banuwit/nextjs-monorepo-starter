import type { Metadata } from "next";
import { MyTaskPage } from "@/features/my-task/components/my-task-page";
import { myTasksData } from "@/mocks/my-task.mock";
import { workspaceToday } from "@/utils/workspace-today";

export const metadata: Metadata = {
  title: "My Task | Dashboard",
  description:
    "Tasks assigned to you in every project, in a table or a calendar.",
};

export default function Page() {
  const today = workspaceToday();
  return <MyTaskPage today={today} initialTasks={myTasksData(today)} />;
}
