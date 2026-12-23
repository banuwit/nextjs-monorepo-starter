import { describe, expect, it } from "vitest";

import { fleetReducer } from "@/features/map-delivery/hooks/use-fleet";
import { openStops, stopsForVan } from "@/features/map-delivery/utils/map-delivery";
import { initialFleet } from "@/mocks/map-delivery.mock";

const vanId = "van-1";
const open = openStops(stopsForVan(initialFleet.stops, vanId));
const van = (state: typeof initialFleet) =>
  state.vans.find((item) => item.id === vanId);

/** The same fleet with only one stop left for the van. */
const lastStop = {
  ...initialFleet,
  stops: initialFleet.stops.filter(
    (stop) => stop.vanId !== vanId || stop.id === open[0]!.id,
  ),
};

describe("fleet", () => {
  it("sends a van back once its last stop is delivered, failed or handed over", () => {
    const stopId = open[0]!.id;
    const other = initialFleet.vans.find(
      (item) => item.id !== vanId && item.status === "en-route",
    )!;
    expect(van(lastStop)?.status).toBe("en-route");
    for (const action of [
      { type: "deliver", stopId },
      { type: "fail", stopId, reason: "no-answer", note: "" },
      { type: "reassign", stopId, vanId: other.id },
    ] as const)
      expect(van(fleetReducer(lastStop, action))?.status).toBe("returning");
  });

  it("keeps driving while stops remain", () => {
    const next = fleetReducer(initialFleet, {
      type: "fail",
      stopId: open[0]!.id,
      reason: "no-answer",
      note: "",
    });
    expect(van(next)?.status).toBe("en-route");
  });

  it("does not plan a rescheduled stop before its new window", () => {
    const next = fleetReducer(initialFleet, {
      type: "reschedule",
      stopId: open[0]!.id,
      window: { start: "19:00", end: "21:00" },
    });
    const stop = next.stops.find((item) => item.id === open[0]!.id)!;
    expect(stop.eta >= "19:00").toBe(true);
    expect(stopsForVan(next.stops, vanId).at(-1)?.id).toBe(stop.id);
  });
});
