import { crudSchemas } from "@/mocks/crud-model";
import { createId } from "@/utils/create-id";
import { parseCsv } from "@/utils/csv";
import type { NewPageExample } from "../types/new-page-example";

/** Kolom file CSV, sama untuk template, export, dan import. */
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
};

export type NewPageImportResult =
  | { ok: true; records: NewPageExample[]; created: number; updated: number }
  | { ok: false; errors: string[] };

const MAX_ERRORS = 20;

/**
 * Baris dengan key yang sudah ada memperbarui data itu; sisanya menjadi data baru.
 * Satu baris salah membatalkan seluruh import.
 */
export function parseNewPageCsv(
  text: string,
  existing: readonly NewPageExample[],
  now: string,
): NewPageImportResult {
  const fail = (...errors: string[]) => ({ ok: false as const, errors });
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

  const errors: string[] = [];
  const records: NewPageExample[] = [];
  const byKey = new Map(existing.map((row) => [row.key, row]));
  const seen = new Set<string>();
  let updated = 0;
  table.forEach((cells, index) => {
    if (index === 0 || cells.every((cell) => cell.trim() === "")) return;
    const line = `Baris ${index + 1}`;
    if (cells.slice(columns.length).some((cell) => cell.trim() !== "")) {
      errors.push(`${line}: jumlah kolom melebihi header.`);
      return;
    }
    const [key = "", value = "", rawType = "", description = "", rawStatus = ""] =
      indexes.map((column) => cells[column] ?? "");
    const type = rawType.trim().toLowerCase();
    const status = rawStatus.trim().toLowerCase();
    if (status !== "aktif" && status !== "nonaktif") {
      errors.push(`${line}, Status: isi dengan Aktif atau Nonaktif.`);
      return;
    }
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
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = String(issue?.path[0]);
      errors.push(
        `${line}, ${fieldLabels[field] ?? field}: ${
          field === "type"
            ? "isi dengan string, number, boolean, atau json."
            : issue?.message
        }`,
      );
      return;
    }
    if (seen.has(parsed.data.key)) {
      errors.push(`${line}: key ${parsed.data.key} muncul lebih dari sekali.`);
      return;
    }
    seen.add(parsed.data.key);
    if (match) updated++;
    records.push(parsed.data);
  });

  if (errors.length > MAX_ERRORS)
    return fail(
      ...errors.slice(0, MAX_ERRORS),
      `…dan ${errors.length - MAX_ERRORS} kesalahan lain.`,
    );
  if (errors.length) return fail(...errors);
  if (!records.length) return fail("File tidak berisi data.");
  return { ok: true, records, created: records.length - updated, updated };
}
