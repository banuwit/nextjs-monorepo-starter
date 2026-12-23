import { describe, expect, it } from "vitest";

import { applyCrudExampleChange } from "@/mocks/crud-examples-change";
import { initialCrudExamples } from "@/mocks/crud-examples.mock";
import { crudSchemas } from "@/mocks/crud-model";

const [first, second] = initialCrudExamples;
if (!first || !second) throw new Error("Fixture butuh minimal dua data.");
const fresh = { ...first, id: "example-new", key: "test.new" };

describe("applyCrudExampleChange", () => {
  it("adds, updates, and deletes without touching the input", () => {
    const added = applyCrudExampleChange(initialCrudExamples, {
      type: "save",
      record: fresh,
      isNew: true,
    });
    expect(added).toHaveLength(initialCrudExamples.length + 1);

    const updated = applyCrudExampleChange(added, {
      type: "save",
      record: { ...fresh, value: "changed" },
      isNew: false,
      expectedUpdatedAt: fresh.updatedAt,
    });
    expect(updated.at(-1)?.value).toBe("changed");

    const deleted = applyCrudExampleChange(updated, {
      type: "delete",
      id: fresh.id,
    });
    expect(deleted).toEqual(initialCrudExamples);
  });

  it("rejects a reused ID and a missing record", () => {
    expect(() =>
      applyCrudExampleChange(initialCrudExamples, {
        type: "save",
        record: first,
        isNew: true,
      }),
    ).toThrow("ID sudah digunakan");
    expect(() =>
      applyCrudExampleChange(initialCrudExamples, {
        type: "delete",
        id: "missing",
      }),
    ).toThrow("tidak ditemukan");
  });

  it("does not delete a record that still has environment values", () => {
    const used = initialCrudExamples.find((item) => item.overrides?.length);
    expect(() =>
      applyCrudExampleChange(initialCrudExamples, {
        type: "delete",
        id: used?.id ?? "",
      }),
    ).toThrow("Masih punya 2 nilai per lingkungan");
  });

  it("rejects a stale edit", () => {
    expect(() =>
      applyCrudExampleChange(initialCrudExamples, {
        type: "save",
        record: first,
        isNew: false,
        expectedUpdatedAt: "2000-01-01T00:00:00.000Z",
      }),
    ).toThrow("sudah berubah");
  });

  it("rejects a duplicate key", () => {
    expect(() =>
      applyCrudExampleChange(initialCrudExamples, {
        type: "save",
        record: { ...fresh, key: second.key },
        isNew: true,
      }),
    ).toThrow("Key sudah digunakan");
  });
});

describe("parameter schema", () => {
  it.each([
    ["number", "12.5", true],
    ["number", " ", false],
    ["boolean", "false", true],
    ["boolean", "yes", false],
    ["json", '{"a":1}', true],
    ["json", "{a}", false],
  ])("%s value %j is valid: %s", (type, value, valid) => {
    const result = crudSchemas.parameters.safeParse({ ...first, type, value });
    expect(result.success).toBe(valid);
  });
});
