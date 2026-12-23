"use client";

import { useId, useMemo, useRef, useState, type ComponentProps } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DownloadIcon, UploadIcon } from "lucide-react";

import { CrudDialog } from "@/components/crud/crud-dialog";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { useConfirmClose } from "@/components/discard-changes-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import type { CrudExampleChange } from "@/mocks/crud-examples-change";
import { downloadCsv, toCsv } from "@/utils/csv";
import { downloadExcel, readExcel } from "@/utils/excel";
import type { NewPageExample } from "../types/new-page-example";
import {
  newPageCsvHeader,
  newPageErrorReportHeader,
  newPageErrorReportRows,
  parseNewPageCsv,
  type NewPageImport,
  type NewPageImportRow,
} from "../utils/new-page-csv";

const results = {
  new: { label: "Baru", tone: "emerald" },
  update: { label: "Diperbarui", tone: "blue" },
  error: { label: "Salah", tone: "rose" },
} as const;

const columns: ColumnDef<DataGridFeatures, NewPageImportRow>[] = [
  {
    id: "line",
    header: () => <DataGridHeader title="Baris" />,
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.line}</span>
    ),
  },
  {
    id: "result",
    header: () => <DataGridHeader title="Hasil" />,
    cell: ({ row: { original } }) => (
      <div className="flex min-w-40 flex-col items-start gap-1 whitespace-normal">
        <StatusBadge tone={results[original.result].tone}>
          {results[original.result].label}
        </StatusBadge>
        {original.errors.map((error) => (
          <span key={error} className="text-xs text-destructive">
            {error}
          </span>
        ))}
      </div>
    ),
  },
  ...newPageCsvHeader.map(
    (title, index): ColumnDef<DataGridFeatures, NewPageImportRow> => ({
      id: title,
      header: () => <DataGridHeader title={title} />,
      cell: ({ row }) => (
        <div className="max-w-48 truncate" title={row.original.cells[index]}>
          {row.original.cells[index]}
        </div>
      ),
    }),
  ),
];

/** Fokus ikut pindah ke langkah berikutnya, karena tombol yang diklik sudah hilang. */
const focusOnMount = (node: HTMLElement | null) => node?.focus();

type Preview = Extract<NewPageImport, { ok: true }>;

/** Pilih file atau tempel, periksa pratinjau, lalu import. */
export function NewPageImportDialog({
  open,
  onOpenChange,
  finalFocus,
  data,
  commit,
}: Pick<
  ComponentProps<typeof CrudDialog>,
  "open" | "onOpenChange" | "finalFocus"
> & {
  /** Semua data, untuk mencocokkan key. */
  data: readonly NewPageExample[];
  commit: (change: CrudExampleChange) => boolean;
}) {
  const pasteId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  // Laporan kesalahan memakai format file yang dipilih.
  const [fromExcel, setFromExcel] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [done, setDone] = useState(false);
  // Dialog tetap terpasang setelah ditutup, jadi isian lama tidak dihitung.
  const dirty = open && !done && text.trim() !== "";
  useUnsavedChanges(dirty);
  const { requestClose, confirmDialog } = useConfirmClose(
    () => onOpenChange(false),
    dirty,
  );

  const count = (result: NewPageImportRow["result"]) =>
    preview?.rows.filter((row) => row.result === result).length ?? 0;
  const failed = count("error");
  // Baris salah lebih dulu; sisanya tetap menurut urutan file.
  const rows = useMemo(
    () =>
      [...(preview?.rows ?? [])].sort(
        (a, b) => Number(b.result === "error") - Number(a.result === "error"),
      ),
    [preview],
  );

  function check(source: string) {
    const next = parseNewPageCsv(source, data, new Date().toISOString());
    setError(next.ok ? "" : next.error);
    setPreview(next.ok ? next : null);
    return next.ok ? next : null;
  }

  async function readFile(file: File) {
    const excel = /\.xlsx?$/i.test(file.name);
    try {
      let source: string;
      if (excel) {
        // Diubah ke CSV, agar isinya melewati pemeriksaan yang sama dan bisa diperbaiki di kotak teks.
        const [header = [], ...rows] = await readExcel(await file.arrayBuffer());
        source = toCsv(header, rows);
      } else source = await file.text();
      setFromExcel(excel);
      setText(source);
      check(source);
    } catch {
      setError(
        excel
          ? "File Excel tidak terbaca. Simpan sebagai .xlsx tanpa kata sandi."
          : "File tidak dapat dibaca.",
      );
    }
  }

  function downloadReport(rows: readonly NewPageImportRow[]) {
    const report = newPageErrorReportRows(rows);
    if (!fromExcel)
      downloadCsv("laporan-kesalahan.csv", newPageErrorReportHeader, report);
    else
      downloadExcel(
        "laporan-kesalahan.xlsx",
        newPageErrorReportHeader,
        report,
      ).catch(() =>
        toast.add({ title: "Laporan gagal dibuat. Coba lagi.", type: "error" }),
      );
  }

  function save() {
    // Diperiksa ulang: data bisa berubah di tab lain sejak pratinjau dibuat.
    const current = check(text);
    if (!current?.records.length) return;
    if (commit({ type: "import", records: current.records })) setDone(true);
    else setError("Data belum tersimpan. Lihat pesan di atas daftar.");
  }

  return (
    <CrudDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
      finalFocus={finalFocus}
      wide={preview && !done ? "xl" : true}
      title={
        done ? "Import selesai" : preview ? "Pratinjau import" : "Import data"
      }
      description={
        done
          ? "Daftar sudah memuat data terbaru."
          : preview
            ? "Belum ada data yang disimpan. Periksa hasilnya sebelum import."
            : "Pilih file Excel atau CSV, atau salin sel dari spreadsheet lalu tempel."
      }
    >
      <div className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {preview ? (
          <>
            <p
              ref={focusOnMount}
              tabIndex={-1}
              role="status"
              className="text-sm outline-none"
            >
              {count("new")} data {done ? "ditambahkan" : "baru"},{" "}
              {count("update")} {done ? "" : "akan "}diperbarui
              {failed > 0 && (
                <span className="font-medium text-destructive">
                  , {failed} baris salah. Perbaiki semuanya agar bisa di-import
                </span>
              )}
              .
            </p>
            {!done && (
              <DataGridClient
                columns={columns}
                data={rows}
                getRowId={(row) => String(row.line)}
                pagination="simple"
                defaultPageSize={10}
                showVisibilityToggle={false}
              />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              {done ? (
                <Button onClick={() => onOpenChange(false)}>Tutup</Button>
              ) : (
                <>
                  {failed > 0 && (
                    <Button
                      variant="outline"
                      className="sm:mr-auto"
                      onClick={() => downloadReport(preview.rows)}
                    >
                      <DownloadIcon data-icon="inline-start" />
                      Unduh laporan kesalahan
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setPreview(null)}>
                    Kembali
                  </Button>
                  <Button disabled={failed > 0} onClick={save}>
                    Import {preview.rows.length} data
                  </Button>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <div>
              <Button
                variant="outline"
                onClick={() => fileInput.current?.click()}
              >
                <UploadIcon data-icon="inline-start" />
                Pilih file
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept=".xlsx,.csv,text/csv"
                aria-label="File Excel atau CSV untuk import"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  // Dikosongkan agar file yang sama bisa dipilih lagi setelah diperbaiki.
                  event.target.value = "";
                  if (file) void readFile(file);
                }}
              />
            </div>
            <Field>
              <FieldLabel htmlFor={pasteId}>
                Atau tempel dari spreadsheet
              </FieldLabel>
              <Textarea
                id={pasteId}
                value={text}
                rows={8}
                spellCheck={false}
                className="max-h-64 font-mono text-xs"
                onChange={(event) => setText(event.target.value)}
              />
              <FieldDescription>
                Sertakan baris judul: {newPageCsvHeader.join(", ")}.
              </FieldDescription>
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={requestClose}>
                Batal
              </Button>
              <Button disabled={!text.trim()} onClick={() => check(text)}>
                Periksa
              </Button>
            </div>
          </>
        )}
      </div>
      {confirmDialog}
    </CrudDialog>
  );
}
