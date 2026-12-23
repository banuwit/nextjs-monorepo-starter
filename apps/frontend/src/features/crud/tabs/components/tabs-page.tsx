"use client";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { CrudResource } from "@/components/crud/crud-resource";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { crudExampleDeleteBlock } from "@/mocks/crud-examples-change";
import { useCrudExamples } from "@/mocks/use-crud-examples";
import type { TabsExample } from "../types/tabs-example";
import { tabsColumns } from "./tabs-columns";
import { TabsForm } from "./tabs-form";

const tabs = [
  { value: "active", label: "Aktif", active: true },
  { value: "inactive", label: "Nonaktif", active: false },
];

export function TabsPage() {
  const { data, ready, error, reload, commit } = useCrudExamples();

  return (
    <AppBody>
      <PageHeading title="Tabs" currentPage="Tabs" />
      <Tabs defaultValue="active" className="gap-4">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="px-3">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => {
          const rows = data.filter((row) => row.isActive === tab.active);
          return (
            <TabsContent key={tab.value} value={tab.value}>
              <CrudResource<TabsExample>
                embedded
                title="Data"
                pattern="dialog"
                cardHeader={
                  <h2 className="font-medium">
                    Data {tab.label.toLowerCase()}
                    {ready && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {rows.length} data
                      </span>
                    )}
                  </h2>
                }
                rows={rows}
                ready={ready}
                error={error}
                reload={reload}
                columns={tabsColumns}
                label={(row) => row.key}
                onSave={(record, isNew, expectedUpdatedAt) =>
                  commit({ type: "save", record, isNew, expectedUpdatedAt })
                }
                onDelete={(record) => commit({ type: "delete", id: record.id })}
                deleteBlockedReason={crudExampleDeleteBlock}
                form={(props) => <TabsForm {...props} active={tab.active} />}
              />
            </TabsContent>
          );
        })}
      </Tabs>
    </AppBody>
  );
}
