import { expect, it } from "vitest";

import { formatNotificationTime } from "@/features/notification/utils/notification-time";

it("moves from minutes to hours, days, then a date", () => {
  const now = "2026-12-24T17:30:00+07:00";
  const at = (createdAt: string) => formatNotificationTime(createdAt, now);
  expect(at("2026-12-24T17:30:00+07:00")).toBe("just now");
  expect(at("2026-12-24T17:22:00+07:00")).toBe("8 min. ago");
  expect(at("2026-12-24T14:30:00+07:00")).toBe("3 hr. ago");
  expect(at("2026-12-23T15:12:00+07:00")).toBe("yesterday");
  expect(at("2026-12-10T00:40:00+07:00")).toBe("10 Dec");
});
