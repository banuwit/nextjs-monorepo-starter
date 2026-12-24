import { describe, expect, it } from "vitest";

import {
  myTaskListParams,
  readMyTaskList,
} from "@/features/my-task/utils/my-task-url";
import { replaceParams } from "@/utils/url-params";

const read = (search: string) =>
  readMyTaskList(new URLSearchParams(search), ["prj-001"]);

describe("my task list in the address", () => {
  it("leaves the default out, keeps the open task, and round-trips the rest", () => {
    expect(replaceParams("?task=a", myTaskListParams(read("")))).toBe(
      "?task=a",
    );
    const search =
      "?search=order+%26+pay&project=prj-001&status=to-do&status=done&view=calendar&groupBy=project";
    expect(replaceParams("", myTaskListParams(read(search)))).toBe(search);
    for (const groupBy of ["milestone", "feature", "scope"])
      expect(read(`groupBy=${groupBy}`).groupBy).toBe(groupBy);
  });

  it("ignores unknown values", () => {
    expect(read("project=prj-999&status=nope&view=gantt&groupBy=note")).toEqual(
      read(""),
    );
  });
});
