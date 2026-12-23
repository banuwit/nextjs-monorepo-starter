import { describe, expect, it } from "vitest";

import {
  newPageCsvHeader,
  newPageCsvRows,
  newPageCsvTemplate,
  newPageErrorReportHeader,
  newPageErrorReportRows,
  parseNewPageCsv,
} from "@/features/crud/new-page/utils/new-page-csv";
import { applyCrudExampleChange } from "@/mocks/crud-examples-change";
import { initialCrudExamples } from "@/mocks/crud-examples.mock";
import { toCsv } from "@/utils/csv";

const now = "2026-12-24T00:00:00.000Z";
const header = newPageCsvHeader.join(",");
const parse = (text: string) => parseNewPageCsv(text, initialCrudExamples, now);
function parseRows(text: string) {
  const result = parse(text);
  if (!result.ok) throw new Error(result.error);
  return result;
}

describe("parseNewPageCsv", () => {
  it("accepts the template and its own export", () => {
    expect(
      parseRows(toCsv(newPageCsvHeader, newPageCsvTemplate)).rows,
    ).toMatchObject([{ line: 2, result: "new", errors: [] }]);
    const result = parseRows(
      toCsv(newPageCsvHeader, newPageCsvRows(initialCrudExamples)),
    );
    expect(result.rows.every((row) => row.result === "update")).toBe(true);
    expect(
      applyCrudExampleChange(initialCrudExamples, {
        type: "import",
        records: result.records,
      }),
    ).toEqual(initialCrudExamples.map((row) => ({ ...row, updatedAt: now })));
  });

  it("adds new records after the existing ones", () => {
    const next = applyCrudExampleChange(initialCrudExamples, {
      type: "import",
      records: parseRows(`${header}\nbaru.satu,TRUE,Boolean,,aktif`).records,
    });
    expect(next).toHaveLength(initialCrudExamples.length + 1);
    expect(next.at(-1)).toMatchObject({ key: "baru.satu", value: "true" });
  });

  it("accepts cells pasted from a spreadsheet, in any column order", () => {
    const { records } = parseRows(
      'Status\tKey\tTipe\tNilai\tDeskripsi\r\nAktif\ttempel.satu\tstring\t"dua\nbaris"\ta, b; c',
    );
    expect(records).toMatchObject([
      { key: "tempel.satu", value: "dua\nbaris", description: "a, b; c" },
    ]);
  });

  it("reports every problem by row number and offers nothing to import", () => {
    const { rows, records } = parseRows(
      [
        header,
        "a.satu,x,number,,Aktif",
        "",
        "a.dua,x,number,,mungkin",
        "a.tiga,x,teks,,Aktif",
        "a.empat,x,string,,Aktif",
        "a.empat,y,string,,Aktif",
        "a.lima,x,string,satu,Aktif,dua",
      ].join("\n"),
    );
    expect(records).toEqual([]);
    expect(rows.map((row) => [row.line, row.result, ...row.errors])).toEqual([
      [2, "error", "Nilai: Nilai harus berupa number yang valid."],
      [
        4,
        "error",
        "Status: isi dengan Aktif atau Nonaktif.",
        "Nilai: Nilai harus berupa number yang valid.",
      ],
      [5, "error", "Tipe: isi dengan string, number, boolean, atau json."],
      [6, "new"],
      [7, "error", "Key a.empat muncul lebih dari sekali."],
      [8, "error", "Jumlah kolom melebihi header."],
    ]);
  });

  it("writes an error report that can be fixed and imported again", () => {
    const { rows } = parseRows(
      `${header}\na.satu,x,number,,Aktif\na.dua,y,string,,Aktif`,
    );
    const report = toCsv(
      newPageErrorReportHeader,
      newPageErrorReportRows(rows),
    );
    expect(report).toContain(
      '"2","Nilai: Nilai harus berupa number yang valid."',
    );
    expect(parseRows(report.replace('"x"', '"1"')).records).toHaveLength(2);
  });

  it("rejects missing columns, empty files, and non-UTF-8 text", () => {
    expect(parse("Key,Nilai\na,b").ok).toBe(false);
    expect(parse("").ok).toBe(false);
    expect(parse(header).ok).toBe(false);
    expect(parse(`${header}\na.b,Caf\uFFFD,string,,Aktif`).ok).toBe(false);
  });
});
