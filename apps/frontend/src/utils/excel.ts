import type { Cell } from "exceljs";

import { downloadBlob } from "@/utils/download";

// Dimuat saat dipakai saja, karena ukurannya besar.
async function loadExcelJs() {
  const loaded = await import("exceljs");
  // Tergantung bundler, isinya ada di modul atau di `default`.
  return "Workbook" in loaded
    ? loaded
    : (loaded as unknown as { default: typeof loaded }).default;
}

/** Isi file .xlsx satu lembar. Teks disimpan sebagai teks, jadi `=…` tidak menjadi formula dan `007` tetap utuh. */
export async function toExcel(
  header: readonly string[],
  rows: readonly (string | number)[][],
  sheetName = "Data",
) {
  const { Workbook } = await loadExcelJs();
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet(sheetName, {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sheet.columns = header.map((title, index) => ({
    header: title,
    width: Math.min(
      60,
      Math.max(12, ...rows.map((row) => String(row[index] ?? "").length + 2)),
    ),
    style: { numFmt: "@" },
  }));
  sheet.getRow(1).font = { bold: true };
  sheet.addRows(rows.map((row) => [...row]));
  return workbook.xlsx.writeBuffer();
}

function cellText(cell: Cell) {
  const { value } = cell;
  if (value === null || value === undefined) return "";
  const result =
    typeof value === "object" && "result" in value ? value.result : value;
  // Tanpa ini tanggal terbaca sebagai teks panjang dengan zona waktu.
  return result instanceof Date ? result.toISOString().slice(0, 10) : cell.text;
}

/**
 * Lembar pertama file .xlsx sebagai baris berisi teks sel, bentuk yang sama dengan `parseCsv`:
 * termasuk header dan baris kosong, sehingga indeks baris sama dengan nomor baris di Excel.
 * Formula dibaca hasilnya. Melempar error bila isinya bukan .xlsx.
 */
export async function readExcel(data: ArrayBuffer): Promise<string[][]> {
  const { Workbook } = await loadExcelJs();
  const workbook = new Workbook();
  await workbook.xlsx.load(data);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];
  return Array.from({ length: sheet.rowCount }, (_, row) =>
    Array.from({ length: sheet.columnCount }, (_, column) =>
      cellText(sheet.getCell(row + 1, column + 1)),
    ),
  );
}

/** Mengunduh baris sebagai file .xlsx. Panggil hanya dari event handler. */
export async function downloadExcel(
  filename: string,
  header: readonly string[],
  rows: readonly (string | number)[][],
) {
  downloadBlob(
    filename,
    new Blob([await toExcel(header, rows)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
}
