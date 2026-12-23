"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { downloadCsv } from "@/utils/csv";
import type {
  SpendDimension,
  SpendGroup,
  SpendItem,
  SpendModelMix,
  SpendWorkspace,
} from "../types/ai-usage";
import {
  formatCurrency,
  scopeGroupToModel,
  SPEND_CSV_HEADER,
  spendCsvRows,
} from "../utils/spend";
import { SpendDetailCard } from "./spend-detail-card";
import { SpendLimitsDialog } from "./spend-limits-dialog";
import { SpendMapCard } from "./spend-map-card";

const ALL_MODELS = "all";

type SpendMapPanelProps = {
  workspace: SpendWorkspace;
  groups: SpendGroup[];
  modelMix: SpendModelMix;
};

function topByCost(items: SpendItem[]) {
  return [...items].sort((a, b) => b.cost - a.cost)[0];
}

export function SpendMapPanel({
  workspace: initialWorkspace,
  groups: initialGroups,
  modelMix,
}: SpendMapPanelProps) {
  const [budget, setBudget] = useState(initialWorkspace.budget);
  const [keyCaps, setKeyCaps] = useState<Record<string, number | null>>({});
  const [limitsDialog, setLimitsDialog] = useState<"budget" | "keys">();
  const [modelId, setModelId] = useState(ALL_MODELS);
  const [groupId, setGroupId] = useState<SpendDimension>("teams");
  const [itemId, setItemId] = useState<string>();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const workspace = { ...initialWorkspace, budget };
  const groups = initialGroups.map((group) =>
    group.id === "apiKeys"
      ? {
          ...group,
          items: group.items.map((item) => ({
            ...item,
            // `null` removes the cap; a missing entry keeps the original one.
            monthlyCap:
              keyCaps[item.id] === undefined
                ? item.monthlyCap
                : (keyCaps[item.id] ?? null),
          })),
        }
      : group,
  );
  const keys = groups.find((group) => group.id === "apiKeys")?.items ?? [];

  const models = groups.find((group) => group.id === "models")?.items ?? [];
  const model = models.find((entry) => entry.id === modelId);
  const flowGroups = groups
    .filter((group) => group.id !== "models")
    .map((group) =>
      model ? scopeGroupToModel(group, model, modelMix) : group,
    );

  const itemSlots = Math.max(
    ...groups
      .filter((group) => group.id !== "models")
      .map((group) => group.items.length),
  );

  const selectedGroup =
    flowGroups.find((group) => group.id === groupId) ?? flowGroups[0];
  const selectedItem =
    selectedGroup?.items.find((item) => item.id === itemId) ??
    (selectedGroup && topByCost(selectedGroup.items));

  if (!selectedGroup || !selectedItem) return null;

  function exportCsv() {
    const modelGroups = groups
      .filter((group) => group.id === "models")
      .map((group) => ({ ...group, items: model ? [model] : group.items }));
    const scope = model ? `-${model.id}` : "";
    const period = `${workspace.startLabel}-${workspace.endLabel}`
      .toLowerCase()
      .replaceAll(" ", "-");
    downloadCsv(
      `ai-usage-${period}${scope}.csv`,
      SPEND_CSV_HEADER,
      spendCsvRows([...modelGroups, ...flowGroups]),
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <SpendMapCard
        workspace={workspace}
        models={models}
        modelId={modelId}
        onModelChange={setModelId}
        groups={flowGroups}
        itemSlots={itemSlots}
        selectedGroup={selectedGroup}
        selectedItem={selectedItem}
        onSelectGroup={(group) => {
          setGroupId(group.id);
          setItemId(topByCost(group.items)?.id);
        }}
        onSelectItem={(item) => setItemId(item.id)}
        onOpenDetails={(item) => {
          setItemId(item.id);
          setDetailsOpen(true);
        }}
        onExport={exportCsv}
        onSetBudget={() => setLimitsDialog("budget")}
        onManageKeys={() => setLimitsDialog("keys")}
      />
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogDescription className="sr-only">
            Usage details for {selectedItem.name}
          </DialogDescription>
          <SpendDetailCard
            workspace={workspace}
            group={selectedGroup}
            item={selectedItem}
            model={model}
          />
        </DialogContent>
      </Dialog>
      <SpendLimitsDialog
        open={limitsDialog === "budget"}
        onOpenChange={() => setLimitsDialog(undefined)}
        title="Set workspace budget"
        description="The gauge and month-end projection are measured against this amount."
        limits={[
          {
            id: "budget",
            label: "Monthly budget",
            hint: `Applies to all of ${workspace.name}.`,
            value: budget,
            required: true,
          },
        ]}
        onSave={(values) => {
          setBudget(values.budget ?? budget);
          toast.add({ title: "Budget updated", type: "success" });
        }}
      />
      <SpendLimitsDialog
        open={limitsDialog === "keys"}
        onOpenChange={() => setLimitsDialog(undefined)}
        title="Manage API keys"
        description="Set a monthly cap per key. Leave it empty for no cap."
        limits={keys.map((key) => ({
          id: key.id,
          label: key.name,
          hint: `${key.meta} · ${formatCurrency(key.cost)} spent this month`,
          value: key.monthlyCap,
        }))}
        onSave={(values) => {
          setKeyCaps(values);
          toast.add({ title: "API key caps updated", type: "success" });
        }}
      />
    </div>
  );
}
