import type { Metadata } from "next";
import { TreeTablePage } from "@/features/table/drag-and-drop/tree/components/tree-table-page";

export const metadata: Metadata = {
  title: "Table · Drag & Drop Tree | Workspace",
  description:
    "A tree table with rows that expand, reorder by drag and drop, and switch on or off.",
};

export default function Page() {
  return <TreeTablePage />;
}
