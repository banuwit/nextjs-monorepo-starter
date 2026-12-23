import { beforeAll, describe, expect, it } from "vitest";

import {
  applyDraftEdits,
  createSheetDraftsFromText,
  newSheetDraft,
  requiredSheetFields,
  type SheetReference,
} from "@/features/task/utils/task-sheet";
import { setTaskProjects } from "@/features/task/utils/task-options";

beforeAll(() => {
  setTaskProjects([
    {
      value: "p1",
      label: "Portal",
      members: [{ label: "Sari", role: "Engineer" }],
      features: [{ value: "f1", label: "Login" }],
      milestones: [{ value: "m1", label: "Sprint 1" }],
      tags: [],
    },
  ]);
});

const reference: SheetReference = {
  getMilestoneOptions: () => [{ value: "Sprint 1", label: "Sprint 1" }],
  getFeatureOptions: () => [{ value: "Login", label: "Login" }],
  getTagOptions: () => [],
};

/** Task, Milestone, Scope, Feature, Person in Charge. */
const line = (title: string, milestone: string, feature: string, person = "") =>
  [title, milestone, "In Scope", feature, person].join("\t");

const paste = (text: string) =>
  createSheetDraftsFromText("p1", text, {}, reference);

describe("pasting rows with milestones and features the project lacks", () => {
  it("accepts them and lists each new name once, in paste order", () => {
    const result = paste(
      [
        line("A", "Backlog", "General"),
        line("B", "backlog", "login"),
        line("C", "Sprint 2", "GENERAL", "Sari"),
      ].join("\n"),
    );
    expect(result).toMatchObject({
      newMilestones: ["Backlog", "Sprint 2"],
      newFeatures: ["General"],
    });
    if ("error" in result) return;
    expect(
      result.drafts.map((draft) => [
        draft.values.milestone,
        draft.values.feature,
      ]),
    ).toEqual([
      ["Backlog", "General"],
      ["Backlog", "Login"],
      ["Sprint 2", "General"],
    ]);
  });

  it("still rejects a person who is not a project member", () => {
    expect(paste(line("A", "Backlog", "General", "WIT"))).toEqual({
      error: "Row 1: “A”: WIT is not a member of Portal.",
    });
  });

  it("rejects a name that is too long", () => {
    expect(paste(line("A", "x".repeat(101), "Login"))).toEqual({
      error: "Row 1: a milestone name cannot be longer than 100 characters.",
    });
  });

  it("accepts new tags too, keeping the spelling of existing ones", () => {
    const tagged = (tags: string) =>
      [line("A", "Sprint 1", "Login"), "", "", "", tags].join("\t");
    const result = paste(
      [tagged("WIT & Client"), tagged("wit & client, Client")].join("\n"),
    );
    expect(result).toMatchObject({ newTags: ["WIT & Client", "Client"] });
    if ("error" in result) return;
    expect(result.drafts.map((draft) => draft.values.tags)).toEqual([
      "WIT & Client",
      "WIT & Client, Client",
    ]);
  });

  it("rejects a tag that is too long", () => {
    const row = [
      line("A", "Sprint 1", "Login"),
      "",
      "",
      "",
      "x".repeat(51),
    ].join("\t");
    expect(paste(row)).toEqual({
      error: "Row 1: a tag name cannot be longer than 50 characters.",
    });
  });
});

describe("optional task dates", () => {
  const edit = (edits: { field: "startDate" | "dueDate"; text: string }[]) =>
    applyDraftEdits(newSheetDraft("p1", { title: "A" }), edits, reference);

  it("does not require either date", () => {
    expect(requiredSheetFields).not.toContain("startDate");
    expect(requiredSheetFields).not.toContain("dueDate");
  });

  it("does not require a person in charge, but keeps scope required", () => {
    expect(requiredSheetFields).not.toContain("personInCharge");
    expect(requiredSheetFields).toContain("scope");
  });

  it("allows a start date alone", () => {
    expect(edit([{ field: "startDate", text: "2026-12-01" }])).toHaveProperty(
      "draft",
    );
  });

  it("rejects a due date without a start date", () => {
    expect(edit([{ field: "dueDate", text: "2026-12-05" }])).toEqual({
      error: "“A”: Fill the start date before the due date.",
    });
  });

  it("accepts both dates pasted together", () => {
    expect(
      edit([
        { field: "dueDate", text: "2026-12-05" },
        { field: "startDate", text: "2026-12-01" },
      ]),
    ).toHaveProperty("draft");
  });
});
