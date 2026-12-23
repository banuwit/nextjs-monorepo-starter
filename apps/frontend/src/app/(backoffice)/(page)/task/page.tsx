import type { Metadata } from "next";
import { TaskPage } from "@/features/task/components/task-page";

export const metadata: Metadata = {
  title: "Task | Dashboard",
  description: "Pick a project and plan its tasks.",
};

export default function Page() {
  return <TaskPage />;
}
