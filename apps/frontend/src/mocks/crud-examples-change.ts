import type { MockEntity } from "./crud-model";

type Example = MockEntity<"parameters">;
export type CrudExampleChange =
  | {
      type: "save";
      record: Example;
      isNew: boolean;
      expectedUpdatedAt?: string;
    }
  | { type: "delete"; id: string }
  /** Record dengan ID yang sudah ada diganti, sisanya ditambahkan. */
  | { type: "import"; records: Example[] };

function assertUniqueKeys(rows: Example[]) {
  if (new Set(rows.map((item) => item.key)).size !== rows.length)
    throw new Error("Key sudah digunakan. Gunakan nilai lain.");
  return rows;
}

/** Alasan record belum boleh dihapus: nilai per lingkungannya harus dihapus lebih dulu. */
export function crudExampleDeleteBlock(record: Example) {
  const count = record.overrides?.length ?? 0;
  return count
    ? `Masih punya ${count} nilai per lingkungan. Hapus dulu nilai itu lewat Edit di halaman New Page.`
    : undefined;
}

export function applyCrudExampleChange(
  current: Example[],
  change: CrudExampleChange,
): Example[] {
  if (change.type === "import") {
    const imported = new Map(change.records.map((item) => [item.id, item]));
    const ids = new Set(current.map((item) => item.id));
    return assertUniqueKeys([
      ...current.map((item) => imported.get(item.id) ?? item),
      ...change.records.filter((item) => !ids.has(item.id)),
    ]);
  }
  const record = change.type === "save" ? change.record : null;
  const id = record?.id ?? (change.type === "delete" ? change.id : "");
  const existing = current.find((item) => item.id === id);
  if (change.type === "save" && change.isNew ? !!existing : !existing)
    throw new Error(
      "Data tidak ditemukan atau ID sudah digunakan. Muat ulang daftar.",
    );
  if (
    change.type === "save" &&
    change.expectedUpdatedAt &&
    existing?.updatedAt !== change.expectedUpdatedAt
  )
    throw new Error(
      "Data sudah berubah di tab lain. Buka ulang data terbaru sebelum menyimpan.",
    );
  const blocked =
    change.type === "delete" && existing && crudExampleDeleteBlock(existing);
  if (blocked) throw new Error(blocked);
  const next = record
    ? change.type === "save" && change.isNew
      ? [...current, record]
      : current.map((item) => (item.id === id ? record : item))
    : current.filter((item) => item.id !== id);
  return assertUniqueKeys(next);
}
