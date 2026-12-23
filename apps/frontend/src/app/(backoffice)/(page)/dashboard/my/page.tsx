import type { Metadata } from "next";
import { MyDashboardPage } from "@/features/dashboard/my/components/my-dashboard-page";
import {
  workspaceHour,
  workspaceToday,
} from "@/features/dashboard/my/utils/today";

export const metadata: Metadata = {
  title: "My Dashboard | Dashboard",
  description: "Your open tasks, your projects, and a calendar of deadlines.",
};

export default function Page() {
  return <MyDashboardPage today={workspaceToday()} hour={workspaceHour()} />;
}
