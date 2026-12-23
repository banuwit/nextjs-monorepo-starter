import type { Metadata } from "next";
import { TabsPage } from "@/features/crud/tabs/components/tabs-page";

export const metadata: Metadata = {
  title: "CRUD · Tabs | Workspace",
  description: "CRUD lists embedded in the tabs of a single page.",
};

export default function Page() {
  return <TabsPage />;
}
