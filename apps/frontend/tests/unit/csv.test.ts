import { expect, it } from "vitest";

import { toCsv } from "@/utils/csv";

it("writes CSV that Excel reads as UTF-8, with every cell quoted", () => {
  expect(toCsv(["Nama", "Nilai"], [['Café "A", B', 2]])).toBe(
    '\uFEFF"Nama","Nilai"\r\n"Café ""A"", B","2"\r\n',
  );
});
