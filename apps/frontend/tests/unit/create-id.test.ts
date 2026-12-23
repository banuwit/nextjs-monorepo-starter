import { expect, it } from "vitest";
import { z } from "zod";

import { createId } from "@/utils/create-id";

it("creates unique, valid v4 UUIDs", () => {
  const ids = Array.from({ length: 1000 }, createId);
  expect(new Set(ids).size).toBe(1000);
  for (const id of ids) expect(z.uuidv4().safeParse(id).success).toBe(true);
});
