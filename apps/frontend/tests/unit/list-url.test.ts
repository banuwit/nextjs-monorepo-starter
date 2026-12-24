import { describe, expect, it } from "vitest";
import {
  listStateParams,
  readListState,
} from "@/components/crud/crud-list-url";
import {
  newPageFilterParams,
  readNewPageFilters,
} from "@/features/crud/new-page/utils/new-page-filters";
import {
  emptyProjectList,
  projectListParams,
  readProjectList,
} from "@/features/project/utils/project-list-url";
import { pickParams, replaceParams } from "@/utils/url-params";

const options = {
  sortKeys: ["key", "type"],
  gallery: true,
  pageSizes: { table: [5, 10], gallery: [12, 24] },
};
const readList = (search: string) =>
  readListState(new URLSearchParams(search), options);

describe("list state in the address", () => {
  it("replaces its own parameters and keeps the others", () => {
    expect(
      replaceParams("?panel=edit&id=1&page=3", { page: null, search: "a&b" }),
    ).toBe("?panel=edit&id=1&search=a%26b");
    expect(replaceParams("?page=3", { page: null })).toBe("");
    expect(pickParams("?a=1&b=2", ["a"])).toBe(pickParams("?a=1", ["a"]));
    expect(pickParams("?a=", ["a"])).not.toBe(pickParams("", ["a"]));
  });

  it("round-trips the CRUD list", () => {
    const state = {
      search: "max upload",
      sort: { key: "type", desc: true },
      page: 2,
      pageSize: 24,
      view: "gallery" as const,
    };
    expect(readList(replaceParams("", listStateParams(state)))).toEqual(state);
    expect(replaceParams("", listStateParams(readList("")))).toBe("");
  });

  it("falls back on unknown values", () => {
    const initial = readList("");
    expect(
      readList("sortBy=password&sortOrder=desc&page=-1&pageSize=9999&view=x"),
    ).toEqual(initial);
    expect(readList("page=1.5&pageSize=12")).toEqual(initial);
  });

  it("round-trips and validates feature filters", () => {
    const filters = {
      type: "json",
      status: "active",
      updated: { from: "2026-12-01", to: "2026-12-24" },
    };
    expect(
      readNewPageFilters(
        new URLSearchParams(replaceParams("", newPageFilterParams(filters))),
      ),
    ).toEqual(filters);
    expect(
      readNewPageFilters(
        new URLSearchParams(
          "type=xml&status=1&updatedFrom=2026-12-24&updatedTo=2026-12-01",
        ),
      ),
    ).toEqual({ type: null, status: null, updated: null });

    const list = {
      ...emptyProjectList,
      query: "app",
      status: "active",
      owner: "Nora Bennett",
      client: "Acme & Co",
      overdueOnly: true,
      sort: { key: "dueDate" as const, desc: true },
      page: 1,
      view: "gantt" as const,
    };
    expect(
      readProjectList(
        new URLSearchParams(replaceParams("", projectListParams(list))),
      ),
    ).toEqual(list);
    expect(
      readProjectList(
        new URLSearchParams(
          "status=toString&view=x&page=0&sortBy=id&sortOrder=desc",
        ),
      ),
    ).toEqual(emptyProjectList);
  });
});
