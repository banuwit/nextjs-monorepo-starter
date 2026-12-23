import { describe, expect, it } from "vitest";

import {
  newPageCsvHeader,
  newPageCsvRows,
  newPageCsvTemplate,
  parseNewPageCsv,
} from "@/features/crud/new-page/utils/new-page-csv";
import { applyCrudExampleChange } from "@/mocks/crud-examples-change";
import { initialCrudExamples } from "@/mocks/crud-examples.mock";
import { toCsv } from "@/utils/csv";

const now = "2026-12-24T00:00:00.000Z";
const header = newPageCsvHeader.join(",");
const parse = (text: string) => parseNewPageCsv(text, initialCrudExamples, now);

describe("parseNewPageCsv", () => {
  it("accepts the template and its own export", () => {
    expect(parse(toCsv(newPageCsvHeader, newPageCsvTemplate))).toMatchObject({
      ok: true,
      created: 1,
      updated: 0,
    });
    const result = parse(
      toCsv(newPageCsvHeader, newPageCsvRows(initialCrudExamples)),
    );
    if (!result.ok) throw new Error(result.errors.join());
    expect(result.updated).toBe(initialCrudExamples.length);
    expect(
      applyCrudExampleChange(initialCrudExamples, {
        type: "import",
        records: result.records,
      }),
    ).toEqual(initialCrudExamples.map((row) => ({ ...row, updatedAt: now })));
  });

  it("adds new records after the existing ones", () => {
    const result = parse(`${header}\nbaru.satu,TRUE,Boolean,,aktif`);
    if (!result.ok) throw new Error(result.errors.join());
    const next = applyCrudExampleChange(initialCrudExamples, {
      type: "import",
      records: result.records,
    });
    expect(next).toHaveLength(initialCrudExamples.length + 1);
    expect(next.at(-1)).toMatchObject({ key: "baru.satu", value: "true" });
  });

  it("reports every bad row by its row number and imports nothing", () => {
    expect(
      parse(
        [
          header,
          "a.satu,x,number,,Aktif",
          "",
          "a.dua,x,string,,mungkin",
          "a.tiga,x,teks,,Aktif",
          "a.empat,x,string,,Aktif",
          "a.empat,y,string,,Aktif",
          "a.lima,x,string,satu,Aktif,dua",
        ].join("\n"),
      ),
    ).toEqual({
      ok: false,
      errors: [
        "Baris 2, Nilai: Nilai harus berupa number yang valid.",
        "Baris 4, Status: isi dengan Aktif atau Nonaktif.",
        "Baris 5, Tipe: isi dengan string, number, boolean, atau json.",
        "Baris 7: key a.empat muncul lebih dari sekali.",
        "Baris 8: jumlah kolom melebihi header.",
      ],
    });
  });

  it("rejects missing columns, empty files, and non-UTF-8 text", () => {
    expect(parse("Key,Nilai\na,b").ok).toBe(false);
    expect(parse("").ok).toBe(false);
    expect(parse(header).ok).toBe(false);
    expect(parse(`${header}\na.b,Caf\uFFFD,string,,Aktif`).ok).toBe(false);
  });
});
