import { describe, expect, it } from "vitest";

import { isInternalPath } from "@/components/window/window-config";
import {
  clampRect,
  MIN_WINDOW,
  resizeRect,
  snapRect,
  snapZone,
} from "@/components/window/window-geometry";

const area = { w: 1000, h: 600 };

describe("window geometry", () => {
  it("keeps a window inside the area, also when the area is smaller", () => {
    expect(clampRect({ x: 900, y: -50, w: 500, h: 300 }, area)).toEqual({
      x: 500, y: 0, w: 500, h: 300,
    });
    expect(clampRect({ x: 10, y: 10, w: 500, h: 300 }, { w: 200, h: 100 })).toEqual({
      x: 0, y: 0, w: 200, h: 100,
    });
  });

  it("stops at the minimum size without moving the opposite edge", () => {
    const start = { x: 100, y: 100, w: 500, h: 300 };
    const rect = resizeRect(start, "nw", 9999, 9999, area);
    expect(rect).toMatchObject(MIN_WINDOW);
    expect(rect.x + rect.w).toBe(600);
    expect(rect.y + rect.h).toBe(400);
  });

  it("snaps at the edges", () => {
    expect(snapZone({ x: 5, y: 200 }, area)).toBe("left");
    expect(snapZone({ x: 995, y: 200 }, area)).toBe("right");
    expect(snapZone({ x: 500, y: -1 }, area)).toBe("max");
    expect(snapZone({ x: 500, y: 200 }, area)).toBeNull();
    expect(snapRect("right", area)).toEqual({ x: 500, y: 0, w: 500, h: 600 });
  });
});

describe("isInternalPath", () => {
  it.each([
    ["/task?view=list", true],
    ["//evil.example", false],
    ["/\\evil.example", false],
    ["https://evil.example", false],
    ["javascript:alert(1)", false],
  ])("%s: %s", (url, expected) => {
    expect(isInternalPath(url)).toBe(expected);
  });
});
