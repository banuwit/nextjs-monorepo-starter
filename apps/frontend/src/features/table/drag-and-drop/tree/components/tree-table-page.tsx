import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { menus } from "@/mocks/menu.mock";
import { TreeMenuTable } from "./tree-menu-table";

export function TreeTablePage() {
  return (
    <AppBody>
      <PageHeading title="Drag & Drop Tree" currentPage="Drag & Drop Tree" />
      <Card>
        <CardHeader>
          <CardTitle>Menus</CardTitle>
          <CardDescription>
            Geser handle untuk mengubah urutan menu dalam induk yang sama.
            Submenu ikut berpindah.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TreeMenuTable menus={menus} />
        </CardContent>
      </Card>
    </AppBody>
  );
}
