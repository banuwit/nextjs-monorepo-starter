import { expect, it } from "vitest";

import { parseCsv, toCsv } from "@/utils/csv";

it("writes CSV that Excel reads as UTF-8, with every cell quoted", () => {
  expect(toCsv(["Nama", "Nilai"], [['Café "A", B', 2]])).toBe(
    '\uFEFF"Nama","Nilai"\r\n"Café ""A"", B","2"\r\n',
  );
});

it("keeps formulas as text but leaves negative numbers alone", () => {
  const csv = toCsv(["=A1"], [["=1+1"], ["@SUM(A1)"], ["-2+3"], ["-5"], [-5.5]]);
  expect(csv).toBe(
    `\uFEFF"'=A1"\r\n"'=1+1"\r\n"'@SUM(A1)"\r\n"'-2+3"\r\n"-5"\r\n"-5.5"\r\n`,
  );
});

it("reads back exactly what it wrote", () => {
  const rows = [
    ["=1+1", "'=1+1", "'biasa", "-5"],
    ['kutip " dan , koma', "dua\r\nbaris", "", "a;b"],
  ];
  const header = ["a", "b", "c", "d"];
  expect(parseCsv(toCsv(header, rows))).toEqual([header, ...rows]);
});

it("reads semicolon files, keeps blank rows, and rejects an open quote", () => {
  expect(parseCsv("a;b\n1,5;x\n\n2;y")).toEqual([
    ["a", "b"],
    ["1,5", "x"],
    [""],
    ["2", "y"],
  ]);
  expect(() => parseCsv('a,b\n"1,2')).toThrow("kutip");
});
