import { crudSchemas } from "@/mocks/crud-model";
import { createId } from "@/utils/create-id";
import { parseCsv } from "@/utils/csv";
import type { NewPageExample } from "../types/new-page-example";

/** Kolom file CSV dan Excel, sama untuk template, export, dan import. */
export const newPageCsvHeader = ["Key", "Nilai", "Tipe", "Deskripsi", "Status"];

export const newPageCsvTemplate = [
  ["contoh.key", "100", "number", "Contoh baris, silakan diganti", "Aktif"],
];

export const newPageCsvRows = (rows: readonly NewPageExample[]) =>
  rows.map((row) => [
    row.key,
    row.value,
    row.type,
    row.description,
    row.isActive ? "Aktif" : "Nonaktif",
  ]);

const fieldLabels: Record<string, string> = {
  key: "Key",
  value: "Nilai",
  type: "Tipe",
  description: "Deskripsi",
  isActive: "Status",
  overrides: "Nilai per lingkungan",
};

export type NewPageImportRow = {
  /** Nomor baris di file, sama dengan nomor baris di spreadsheet. */
  line: number;
  /** Isi asli, sesuai urutan `newPageCsvHeader`. */
  cells: string[];
  result: "new" | "update" | "error";
  errors: string[];
};

export type NewPageImport =
  /** File tidak dapat dibaca sama sekali. */
  | { ok: false; error: string }
  /** `records` kosong bila ada baris salah: import berlaku untuk semua baris atau tidak sama sekali. */
  | { ok: true; rows: NewPageImportRow[]; records: NewPageExample[] };

/**
 * Memeriksa CSV atau sel yang ditempel dari spreadsheet. Baris dengan key yang sudah ada
 * memperbarui data itu; sisanya menjadi data baru.
 */
export function parseNewPageCsv(
  text: string,
  existing: readonly NewPageExample[],
  now: string,
): NewPageImport {
  const fail = (error: string) => ({ ok: false as const, error });
  // Karakter pengganti berarti file bukan UTF-8; tanpa ini huruf beraksen rusak diam-diam.
  if (text.includes("\uFFFD"))
    return fail("File bukan UTF-8. Simpan ulang sebagai “CSV UTF-8” di Excel.");

  let table: string[][];
  try {
    table = parseCsv(text);
  } catch (cause) {
    return fail(cause instanceof Error ? cause.message : "File tidak terbaca.");
  }
  const columns = (table[0] ?? []).map((name) => name.trim().toLowerCase());
  const indexes = newPageCsvHeader.map((name) =>
    columns.indexOf(name.toLowerCase()),
  );
  const missing = newPageCsvHeader.filter((_, index) => indexes[index] === -1);
  if (missing.length)
    return fail(
      `Kolom tidak ditemukan: ${missing.join(", ")}. Gunakan template.`,
    );

  const rows: NewPageImportRow[] = [];
  const records: NewPageExample[] = [];
  const byKey = new Map(existing.map((row) => [row.key, row]));
  const seen = new Set<string>();
  table.forEach((source, index) => {
    if (index === 0 || source.every((cell) => cell.trim() === "")) return;
    const cells = indexes.map((column) => source[column] ?? "");
    const [
      key = "",
      value = "",
      rawType = "",
      description = "",
      rawStatus = "",
    ] = cells;
    const errors: string[] = [];
    if (source.slice(columns.length).some((cell) => cell.trim() !== ""))
      errors.push("Jumlah kolom melebihi header.");
    const status = rawStatus.trim().toLowerCase();
    if (status !== "aktif" && status !== "nonaktif")
      errors.push("Status: isi dengan Aktif atau Nonaktif.");
    const type = rawType.trim().toLowerCase();
    const match = byKey.get(key.trim());
    const parsed = crudSchemas.parameters.safeParse({
      id: match?.id ?? createId(),
      createdAt: match?.createdAt ?? now,
      updatedAt: now,
      key,
      // Excel mengubah true/false menjadi TRUE/FALSE.
      value: type === "boolean" ? value.trim().toLowerCase() : value,
      type,
      description,
      isActive: status === "aktif",
      // Not in the file: an update keeps what the record has.
      color: match?.color,
      overrides: match?.overrides,
    });
    if (parsed.success) records.push(parsed.data);
    else
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0]);
        errors.push(
          `${fieldLabels[field] ?? field}: ${
            field === "type"
              ? "isi dengan string, number, boolean, atau json."
              : issue.message
          }`,
        );
      }
    if (seen.has(key.trim()))
      errors.push(`Key ${key.trim()} muncul lebih dari sekali.`);
    if (key.trim()) seen.add(key.trim());
    rows.push({
      line: index + 1,
      cells,
      result: errors.length ? "error" : match ? "update" : "new",
      errors,
    });
  });

  if (!rows.length) return fail("Tidak ada baris data di bawah header.");
  const failed = rows.some((row) => row.result === "error");
  return { ok: true, rows, records: failed ? [] : records };
}

/** Semua baris beserta kesalahannya; setelah diperbaiki, file ini bisa langsung di-import. */
export const newPageErrorReportHeader = [
  ...newPageCsvHeader,
  "Baris",
  "Kesalahan",
];
export const newPageErrorReportRows = (rows: readonly NewPageImportRow[]) =>
  rows.map((row) => [...row.cells, row.line, row.errors.join(" ")]);
