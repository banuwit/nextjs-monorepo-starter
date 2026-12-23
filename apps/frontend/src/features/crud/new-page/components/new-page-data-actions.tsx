"use client";

import { useRef, useState } from "react";
import {
  ChevronDownIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  UploadIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CrudExampleChange } from "@/mocks/crud-examples-change";
import { downloadCsv } from "@/utils/csv";
import type { NewPageExample } from "../types/new-page-example";
import {
  newPageCsvHeader,
  newPageCsvRows,
  newPageCsvTemplate,
  parseNewPageCsv,
} from "../utils/new-page-csv";

type Outcome =
  | { ok: true; created: number; updated: number }
  | { ok: false; errors: string[] };

export function NewPageDataActions({
  data,
  rows,
  ready,
  commit,
}: {
  /** Semua data, untuk mencocokkan key saat import. */
  data: readonly NewPageExample[];
  /** Data yang sudah difilter, untuk export. */
  rows: readonly NewPageExample[];
  ready: boolean;
  commit: (change: CrudExampleChange) => boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  // Disimpan setelah dialog ditutup agar isinya tidak hilang selama animasi.
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  async function importFile(file: File) {
    let result: Outcome;
    try {
      const parsed = parseNewPageCsv(
        await file.text(),
        data,
        new Date().toISOString(),
      );
      result =
        !parsed.ok || commit({ type: "import", records: parsed.records })
          ? parsed
          : {
              ok: false,
              errors: ["Data belum tersimpan. Lihat pesan di atas daftar."],
            };
    } catch {
      result = { ok: false, errors: ["File tidak dapat dibaca."] };
    }
    setOutcome(result);
    setOpen(true);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button ref={trigger} variant="outline" disabled={!ready} />}
        >
          Import/Export
          <ChevronDownIcon data-icon="inline-end" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem
            onClick={() =>
              downloadCsv(
                "template-data.csv",
                newPageCsvHeader,
                newPageCsvTemplate,
              )
            }
          >
            <FileSpreadsheetIcon />
            Unduh template
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => fileInput.current?.click()}>
            <UploadIcon />
            Import CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={rows.length === 0}
            onClick={() =>
              downloadCsv("data.csv", newPageCsvHeader, newPageCsvRows(rows))
            }
          >
            <DownloadIcon />
            Export CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        aria-label="File CSV untuk import"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Dikosongkan agar file yang sama bisa dipilih lagi setelah diperbaiki.
          event.target.value = "";
          if (file) void importFile(file);
        }}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" finalFocus={trigger}>
          <DialogHeader>
            <DialogTitle>
              {outcome?.ok ? "Import selesai" : "Import gagal"}
            </DialogTitle>
            <DialogDescription>
              {outcome?.ok
                ? `${outcome.created} data ditambahkan, ${outcome.updated} diperbarui.`
                : "Tidak ada data yang disimpan. Perbaiki lalu import lagi."}
            </DialogDescription>
          </DialogHeader>
          {outcome && !outcome.ok && (
            <ul className="max-h-64 list-disc space-y-1 overflow-y-auto ps-5 text-sm text-destructive">
              {outcome.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <DialogClose render={<Button />}>Tutup</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
