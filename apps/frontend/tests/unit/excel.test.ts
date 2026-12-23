import { Workbook } from "exceljs";
import { describe, expect, it } from "vitest";

import {
  newPageCsvHeader,
  newPageCsvRows,
  parseNewPageCsv,
} from "@/features/crud/new-page/utils/new-page-csv";
import { initialCrudExamples } from "@/mocks/crud-examples.mock";
import { toCsv } from "@/utils/csv";
import { readExcel, toExcel } from "@/utils/excel";

const asArrayBuffer = (data: unknown) => data as ArrayBuffer;

describe("excel", () => {
  it("round-trips text as text and keeps line numbers", async () => {
    const rows = [
      ["=1+1", "007", "dua\nbaris"],
      ["", "", ""],
      ["a", "", "é"],
    ];
    expect(
      await readExcel(asArrayBuffer(await toExcel(["A", "B", "C"], rows))),
    ).toEqual([["A", "B", "C"], ...rows]);
  });

  it("reads dates, formula results, booleans, and columns after a gap", async () => {
    const workbook = new Workbook();
    const sheet = workbook.addWorksheet("X");
    sheet.getCell("A1").value = new Date("2026-12-24T00:00:00Z");
    sheet.getCell("C1").value = { formula: "1+1", result: 2 };
    sheet.getCell("D1").value = true;
    expect(
      await readExcel(asArrayBuffer(await workbook.xlsx.writeBuffer())),
    ).toEqual([["2026-12-24", "", "2", "true"]]);
  });

  it("imports its own export of /crud/new-page", async () => {
    const [header = [], ...rows] = await readExcel(
      asArrayBuffer(
        await toExcel(newPageCsvHeader, newPageCsvRows(initialCrudExamples)),
      ),
    );
    const result = parseNewPageCsv(
      toCsv(header, rows),
      initialCrudExamples,
      "2026-12-24T00:00:00.000Z",
    );
    expect(result.ok && result.records).toHaveLength(
      initialCrudExamples.length,
    );
  });

  it("rejects a file that is not .xlsx", async () => {
    await expect(
      readExcel(asArrayBuffer(new TextEncoder().encode("Key,Nilai").buffer)),
    ).rejects.toThrow();
  });
});
