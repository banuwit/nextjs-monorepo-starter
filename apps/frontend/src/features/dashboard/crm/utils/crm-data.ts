import {
  crmLastMonth,
  crmRateMetrics,
  crmStages,
  type CrmOpportunity,
} from "@/mocks/dashboard-crm.mock";

import type { Delta, KpiItem } from "../types/dashboard";
import { usdWhole } from "./format";

function growth(change: number, value: string): Delta {
  if (change === 0) return { value, direction: "flat", sentiment: "neutral" };
  return change > 0
    ? { value: `+${value}`, direction: "up", sentiment: "good" }
    : { value, direction: "down", sentiment: "bad" };
}

/** Headline numbers; value and count come from the same deals the page lists. */
export function crmKpis(opportunities: readonly CrmOpportunity[]): KpiItem[] {
  const value = opportunities.reduce((sum, row) => sum + row.value, 0);
  const valueChange = Math.round((value / crmLastMonth.value - 1) * 100);
  const countChange = opportunities.length - crmLastMonth.count;
  return [
    {
      label: "Pipeline value",
      value: usdWhole.format(value),
      delta: growth(valueChange, `${valueChange}%`),
      context: `vs ${usdWhole.format(crmLastMonth.value)} last month`,
    },
    {
      label: "Open opportunities",
      value: String(opportunities.length),
      delta: growth(countChange, String(countChange)),
      context: `vs ${crmLastMonth.count} last month`,
    },
    ...crmRateMetrics,
  ];
}

export function summarizeCrmLeadFlow(
  points: readonly { qualified: number; booked: number }[],
) {
  const qualified = points.reduce((total, point) => total + point.qualified, 0);
  const booked = points.reduce((total, point) => total + point.booked, 0);
  return {
    qualified,
    booked,
    bookingRate: qualified ? Math.round((booked / qualified) * 100) : 0,
  };
}

export type CrmStageSummary = {
  stage: CrmOpportunity["stage"];
  count: number;
  value: number;
  atRisk: number;
};

/** Count, value, and at-risk deals per stage, in pipeline order. */
export function summarizeCrmStages(
  opportunities: readonly CrmOpportunity[],
): CrmStageSummary[] {
  return crmStages.map((stage) => {
    const rows = opportunities.filter((opportunity) => opportunity.stage === stage);
    return {
      stage,
      count: rows.length,
      value: rows.reduce((sum, row) => sum + row.value, 0),
      atRisk: rows.filter((row) => row.health === "At Risk").length,
    };
  });
}

export function opportunityValueError(value: number) {
  if (!Number.isFinite(value)) return "Enter a deal value.";
  if (value <= 0) return "Deal value must be greater than zero.";
  if (value > 10_000_000) return "Deal value must be $10,000,000 or less.";
  return null;
}
