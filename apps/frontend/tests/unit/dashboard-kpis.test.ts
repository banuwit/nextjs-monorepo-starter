import { describe, expect, it } from "vitest";

import { describeFunnel, largestLoss } from "@/features/dashboard/academy/utils/academy";
import { crmKpis } from "@/features/dashboard/crm/utils/crm-data";
import { patientsTodayKpi } from "@/features/dashboard/healthcare/utils/healthcare";
import { oeeFrom } from "@/features/dashboard/manufacture/utils/manufacture";
import { daysLeftLabel } from "@/features/dashboard/productivity/utils/productivity";
import { summarizeFlow, visitorKpis } from "@/features/dashboard/zoo/utils/zoo";
import { academyFunnel } from "@/mocks/dashboard-academy.mock";
import { crmOpportunities } from "@/mocks/dashboard-crm.mock";
import {
  financeBills,
  financeIncome,
  financeMetrics,
  financeSpentThisMonth,
  financeTransactions,
} from "@/mocks/dashboard-finance.mock";
import {
  healthcareBeds,
  healthcareFlowToday,
  healthcareFlowYesterday,
  healthcareMetrics,
} from "@/mocks/dashboard-healthcare.mock";
import {
  humanResourceDepartments,
  humanResourceHeadcountTrend,
  humanResourceLeaveToday,
  humanResourceMetrics,
} from "@/mocks/dashboard-human-resource.mock";
import {
  manufactureLines,
  manufactureMetrics,
  manufactureOee,
} from "@/mocks/dashboard-manufacture.mock";
import { productivityNotes, productivityProjects } from "@/mocks/dashboard-productivity.mock";
import { zooFlowToday, zooFlowYesterday } from "@/mocks/dashboard-zoo.mock";

const today = "2026-12-24T12:00:00Z";
const day = today.slice(0, 10);

const metric = (items: readonly { label: string; value: string; context?: string }[], label: string) =>
  items.find((item) => item.label === label)!;
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

describe("dashboard KPIs match the data on their cards", () => {
  it("CRM follows the listed deals, including edits", () => {
    const kpis = crmKpis(crmOpportunities);
    expect(metric(kpis, "Pipeline value").value).toBe("$690,700");
    expect(metric(kpis, "Open opportunities").value).toBe(String(crmOpportunities.length));
    const edited = crmOpportunities.map((row, index) => (index ? row : { ...row, value: row.value + 1000 }));
    expect(metric(crmKpis(edited), "Pipeline value").value).toBe("$691,700");
    expect(crmKpis([])[0]?.delta).toMatchObject({ value: "-100%", direction: "down" });
  });

  it("Finance savings rate", () => {
    const income = sum(financeIncome.map((source) => source.amount));
    const rate = (1 - financeSpentThisMonth / income) * 100;
    expect(metric(financeMetrics, "Savings rate").value).toBe(`${rate.toFixed(1)}%`);
  });

  it("Human Resource headcount and attrition", () => {
    const end = humanResourceHeadcountTrend.at(-1)!.headcount;
    expect(end).toBe(sum(humanResourceDepartments.map((row) => row.headcount)));
    expect(metric(humanResourceMetrics, "Headcount").value).toBe(end.toLocaleString("en-US"));
    expect(metric(humanResourceMetrics, "Headcount")).toMatchObject({
      trend: humanResourceHeadcountTrend.slice(-7).map((row) => row.headcount),
    });
    const average = sum(humanResourceHeadcountTrend.map((row) => row.headcount)) / 12;
    const attrition = (sum(humanResourceHeadcountTrend.map((row) => row.exits)) / average) * 100;
    expect(metric(humanResourceMetrics, "Attrition rate (12 mo)").value).toBe(`${attrition.toFixed(1)}%`);
  });

  it("Healthcare beds and patients", () => {
    const occupied = healthcareBeds.filter((bed) => bed.state === "occupied").length;
    expect(metric(healthcareMetrics, "Bed occupancy")).toMatchObject({
      value: `${Math.round((occupied / healthcareBeds.length) * 100)}%`,
      context: `${occupied} of ${healthcareBeds.length} beds`,
    });
    expect(patientsTodayKpi(healthcareFlowToday, healthcareFlowYesterday, 8)).toMatchObject({
      value: "20",
      delta: { value: "+18%" },
    });
    expect(patientsTodayKpi(healthcareFlowToday, healthcareFlowYesterday, 3).delta).toBeUndefined();
  });

  it("Zoo visitors follow the hour", () => {
    const flow = summarizeFlow(zooFlowToday, 9);
    const kpis = visitorKpis(zooFlowToday, zooFlowYesterday, 9);
    expect(kpis.map((item) => item.value)).toEqual([String(flow.entries), String(flow.inside)]);
  });

  it("Manufacture throughput and OEE", () => {
    const morning = manufactureLines.filter((line) => line.shift === "Morning");
    expect(metric(manufactureMetrics, "Throughput")).toMatchObject({
      value: `${sum(morning.map((line) => line.actual))} units/hr`,
      context: `vs ${sum(morning.map((line) => line.target))} planned`,
    });
    expect(metric(manufactureMetrics, "OEE").value).toBe(`${oeeFrom(manufactureOee).toFixed(1)}%`);
  });

  it("Academy names the largest drop-off", () => {
    expect(largestLoss(describeFunnel(academyFunnel))).toBe("Completed → Certified");
    expect(largestLoss([])).toBeNull();
  });
});

describe("dates relative to today", () => {
  it("keeps upcoming items ahead of today and past items behind it", () => {
    const upcoming = [
      ...productivityProjects(today).map((row) => row.due),
      ...financeBills(today).map((row) => row.due),
      ...humanResourceLeaveToday(today).map((row) => row.backOn),
    ];
    expect(upcoming.every((date) => date > day)).toBe(true);
    const past = [...productivityNotes(today), ...financeTransactions(today)].map((row) => row.date);
    expect(past.every((date) => date <= day)).toBe(true);
    expect(financeTransactions(today).at(-1)?.date).toBe("2026-12-14");
  });

  it("labels days left", () => {
    expect([8, 1, 0, -1, -2].map(daysLeftLabel)).toEqual([
      "8 days left",
      "1 day left",
      "due today",
      "1 day overdue",
      "2 days overdue",
    ]);
  });
});
