import { describe, expect, it } from "vitest";

import { capStatus, costChange, tokensChange } from "@/features/ai-usage/utils/spend";
import { spendGroups, spendWorkspace } from "@/mocks/ai-usage.mock";

const models = spendGroups.find((group) => group.id === "models")!.items;

describe("AI usage spend", () => {
  it("shows a single model's own change", () => {
    for (const model of models) expect(costChange([model])).toBeCloseTo(model.change);
  });

  it("keeps the workspace change within the range of its models", () => {
    const changes = models.map((model) => model.change);
    expect(costChange(models)).toBeGreaterThan(Math.min(...changes));
    expect(costChange(models)).toBeLessThan(Math.max(...changes));
    expect(costChange([])).toBe(0);
  });

  it("compares day 30 with a full 30-day month", () => {
    const { tokens } = spendWorkspace.previous;
    expect(tokensChange(tokens, spendWorkspace)).toBeCloseTo(0);
  });

  it("separates a reached cap from one that is only projected", () => {
    expect(capStatus(302, 300, spendWorkspace).outlook).toBe("The cap has been reached.");
    expect(capStatus(295, 300, spendWorkspace).outlook).toBe(
      "On pace to pass the cap around day 31.",
    );
    expect(capStatus(150, 300, spendWorkspace).outlook).toBe("On pace for 52% by month end.");
  });
});
