import { expect, it } from "vitest";

import { hasUnsavedChanges, leavingHref } from "@/hooks/use-unsaved-changes";

it("reports unsaved changes only when a page holds them", () => {
  const page = new EventTarget();
  expect(hasUnsavedChanges(page)).toBe(false);
  expect(hasUnsavedChanges(null)).toBe(false);
  page.addEventListener("app:unsaved-check", (event) => event.preventDefault());
  expect(hasUnsavedChanges(page)).toBe(true);
});

it("only treats links that leave the page in this tab as leaving", () => {
  const current = "https://app.test/crud/new-page/1/edit?tab=a";
  const leaving = (href: string, link = {}) =>
    leavingHref({ href, ...link }, current);

  expect(leaving("/crud/new-page?q=1#top")).toBe("/crud/new-page?q=1#top");
  expect(leaving("https://app.test/leads", { target: "_self" })).toBe("/leads");

  expect(leaving("?tab=b")).toBeNull();
  expect(leaving("#main-content")).toBeNull();
  expect(leaving("https://other.test/leads")).toBeNull();
  expect(leaving("/leads", { target: "_blank" })).toBeNull();
  expect(leaving("/leads", { download: true })).toBeNull();
  expect(leaving("/leads", { opensWindow: true })).toBeNull();
});
