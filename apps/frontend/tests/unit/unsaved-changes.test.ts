import { expect, it } from "vitest";

import { hasUnsavedChanges } from "@/hooks/use-unsaved-changes";

it("reports unsaved changes only when a page holds them", () => {
  const page = new EventTarget();
  expect(hasUnsavedChanges(page)).toBe(false);
  expect(hasUnsavedChanges(null)).toBe(false);
  page.addEventListener("app:unsaved-check", (event) => event.preventDefault());
  expect(hasUnsavedChanges(page)).toBe(true);
});
