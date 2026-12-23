import { describe, expect, it } from "vitest";

import { spendLimitSchema } from "@/features/ai-usage/schemas/spend-limit.schema";
import {
  capStatus,
  costChange,
  SPEND_CSV_HEADER,
  spendCsvRows,
  tokensChange,
} from "@/features/ai-usage/utils/spend";
import { spendGroups, spendWorkspace } from "@/mocks/ai-usage.mock";

const models = spendGroups.find((group) => group.id === "models")!.items;

describe("AI usage spend", () => {
  it("shows a single model's own change", () => {
    for (const model of models)
      expect(costChange([model])).toBeCloseTo(model.change);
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
    expect(capStatus(302, 300, spendWorkspace).outlook).toBe(
      "The cap has been reached.",
    );
    expect(capStatus(295, 300, spendWorkspace).outlook).toBe(
      "On pace to pass the cap around day 31.",
    );
    expect(capStatus(150, 300, spendWorkspace).outlook).toBe(
      "On pace for 52% by month end.",
    );
  });

  it("exports one row per item, matching the header", () => {
    const rows = spendCsvRows(spendGroups);
    expect(rows).toHaveLength(
      spendGroups.flatMap((group) => group.items).length,
    );
    for (const row of rows) expect(row).toHaveLength(SPEND_CSV_HEADER.length);
    expect(rows[0]).toEqual([
      "Models",
      "Claude Sonnet 5",
      "Anthropic",
      475,
      85_400_000,
      14,
      3920,
      58,
      "",
    ]);
  });

  it("reads an empty limit as no cap and rejects zero and separators", () => {
    expect(spendLimitSchema.parse(" ")).toBeNull();
    expect(spendLimitSchema.parse("450")).toBe(450);
    for (const value of ["0", "1,000", "-5", "12.5", "1000001"])
      expect(spendLimitSchema.safeParse(value).success).toBe(false);
  });
});
