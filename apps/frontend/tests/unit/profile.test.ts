import { describe, expect, it } from "vitest";

import { profileDocumentSchema } from "@/features/profile/schemas/profile-document.schema";
import { profileEditSchema } from "@/features/profile/schemas/profile-edit.schema";
import { applyProfileState } from "@/features/profile/utils/profile";
import { profile } from "@/mocks/profile.mock";

const values = {
  jobTitle: "Staff Engineer",
  workplace: "Hybrid",
  timeZone: "UTC+7",
  bio: "Hello.",
} as const;

describe("profile", () => {
  it("repeats edited values in the sections and keeps the others", () => {
    const columns = applyProfileState(profile.employment[0].columns, {
      ...values,
      active: false,
      updatedAt: "",
    });
    const fields = columns.flat();
    expect(fields).toContainEqual({
      label: "Job title",
      value: "Staff Engineer",
    });
    expect(fields).toContainEqual({ label: "Manager", value: "Pravi K." });
  });

  it("accepts UTC offsets only, including the current one", () => {
    const ok = (timeZone: string) =>
      profileEditSchema.safeParse({ ...values, timeZone }).success;
    for (const zone of [profile.timeZone, "UTC", "UTC-08:00", "UTC+14"])
      expect(ok(zone)).toBe(true);
    for (const zone of ["", "GMT+7", "UTC+15", "UTC+7:60"])
      expect(ok(zone)).toBe(false);
  });

  it("rejects a missing, empty, or oversized document file", () => {
    const ok = (file: unknown) =>
      profileDocumentSchema.safeParse({
        file,
        name: "Tax form",
        category: "Other",
      }).success;
    expect(ok(new File(["x"], "a.pdf"))).toBe(true);
    expect(ok(undefined)).toBe(false);
    expect(ok(new File([], ""))).toBe(false);
    expect(ok(new File([new Uint8Array(10 * 1024 * 1024 + 1)], "b.pdf"))).toBe(
      false,
    );
  });
});
