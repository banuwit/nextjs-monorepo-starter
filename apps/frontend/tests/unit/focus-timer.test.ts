import { describe, expect, it } from "vitest";

import { initialTimer, timerReducer } from "@/features/dashboard/productivity/utils/focus-timer";

const start = 1_000_000;
const running = timerReducer(initialTimer(25), { type: "toggle", now: start });

describe("focus timer", () => {
  it("follows the clock when ticks are missed", () => {
    const later = timerReducer(running, { type: "tick", now: start + 10 * 60_000 });
    expect(later.remaining).toBe(15 * 60);
  });

  it("keeps the remainder while paused", () => {
    const paused = timerReducer(running, { type: "toggle", now: start + 60_000 });
    expect(paused).toMatchObject({ remaining: 24 * 60, endsAt: null });
    expect(timerReducer(paused, { type: "tick", now: start + 900_000 })).toBe(paused);
    const resumed = timerReducer(paused, { type: "toggle", now: start + 900_000 });
    expect(timerReducer(resumed, { type: "tick", now: start + 960_000 }).remaining).toBe(23 * 60);
  });

  it("counts one session when it ends, even long after the end", () => {
    const done = timerReducer(running, { type: "tick", now: start + 3 * 3_600_000 });
    expect(done).toMatchObject({ remaining: 1500, endsAt: null, sessions: 1, completedMinutes: 25 });
    expect(timerReducer(done, { type: "tick", now: start + 4 * 3_600_000 })).toBe(done);
  });

  it("stops on reset and on a new length", () => {
    expect(timerReducer(running, { type: "reset" })).toMatchObject({ remaining: 1500, endsAt: null });
    expect(timerReducer(running, { type: "preset", minutes: 50 })).toMatchObject({
      duration: 3000,
      remaining: 3000,
      endsAt: null,
    });
  });
});
