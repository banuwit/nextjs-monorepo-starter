import { describe, expect, it } from "vitest";
import {
  readTaskView,
  taskViewParams,
} from "@/features/task/utils/task-view-url";
import { replaceParams } from "@/utils/url-params";

const read = (search: string) => readTaskView(new URLSearchParams(search));

describe("task view in the address", () => {
  it("leaves the default out and round-trips the rest", () => {
    expect(replaceParams("", taskViewParams(read("")))).toBe("");
    for (const search of [
      "?view=board&groupBy=milestone",
      "?view=gantt",
      "?view=calendar",
    ])
      expect(replaceParams("", taskViewParams(read(search)))).toBe(search);
  });

  it("ignores unknown values", () => {
    expect(read("view=list&groupBy=note")).toEqual(read(""));
  });
});
