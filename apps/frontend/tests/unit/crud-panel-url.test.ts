import { describe, expect, it } from "vitest";
import { panelSearch, readPanel } from "@/components/crud/crud-panel-url";

describe("CRUD panel address", () => {
  it("round-trips every panel and keeps other parameters", () => {
    for (const panel of [
      { mode: "create" },
      { mode: "view", id: "a b" },
      { mode: "edit", id: "1" },
    ] as const) {
      const search = panelSearch("?tab=x&panel=view&id=old", panel);
      expect(readPanel(search)).toEqual(panel);
      expect(new URLSearchParams(search).get("tab")).toBe("x");
    }
    expect(panelSearch("?tab=x&panel=view&id=1", null)).toBe("?tab=x");
    expect(panelSearch("?panel=new", null)).toBe("");
  });

  it("ignores unknown modes and a record panel without id", () => {
    for (const search of ["", "?panel=delete&id=1", "?panel=edit", "?id=1"])
      expect(readPanel(search)).toBeNull();
  });
});
