"use client";

import { useState, type ReactNode } from "react";

import { crmOpportunities, type CrmOpportunity } from "@/mocks/dashboard-crm.mock";

import { crmKpis, summarizeCrmStages } from "../utils/crm-data";
import { CrmOpportunities } from "./crm-opportunities";
import { CrmPipelineStages } from "./crm-pipeline-stages";
import { KpiStrip } from "./kpi-strip";

/** Owns deal state so the KPIs and stage totals update as soon as a deal is edited. */
export function CrmPipeline({ children }: { children: ReactNode }) {
  const [opportunities, setOpportunities] = useState<CrmOpportunity[]>(crmOpportunities);
  const [stage, setStage] = useState<CrmOpportunity["stage"] | null>(null);

  return (
    <>
      <KpiStrip label="Pipeline metrics" items={crmKpis(opportunities)} />
      {children}
      <CrmPipelineStages
        stages={summarizeCrmStages(opportunities)}
        selected={stage}
        onSelect={setStage}
      />
      <CrmOpportunities
        opportunities={opportunities}
        stage={stage}
        onSave={(next) =>
          setOpportunities((current) =>
            current.map((opportunity) => (opportunity.id === next.id ? next : opportunity)),
          )
        }
      />
    </>
  );
}
