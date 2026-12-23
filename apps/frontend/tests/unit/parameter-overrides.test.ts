import { describe, expect, it } from "vitest";

import { crudSchemas } from "@/mocks/crud-model";

const at = "2026-12-24T00:00:00.000Z";
const stamp = { createdAt: at, updatedAt: at };
const row = (environment: string, value: string) => ({
  id: `${environment}-${value}`,
  ...stamp,
  environment,
  value,
  note: "",
});
const check = (overrides?: unknown[]) =>
  crudSchemas.parameters.safeParse({
    id: "a",
    ...stamp,
    key: "app.limit",
    value: "1",
    description: "",
    type: "number",
    isActive: true,
    overrides,
  });

describe("parameter overrides", () => {
  it("accepts records without them and one value per environment", () => {
    expect(check().success).toBe(true);
    expect(check([row("staging", "2"), row("production", "3")]).success).toBe(
      true,
    );
  });

  it("reports a repeated environment or a wrong type on the table field", () => {
    for (const rows of [
      [row("staging", "2"), row("staging", "3")],
      [row("staging", "abc")],
    ])
      expect(check(rows).error?.issues.map((issue) => issue.path)).toEqual([
        ["overrides"],
      ]);
  });
});
