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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import type { CrudExampleChange } from "@/mocks/crud-examples-change";
import { downloadCsv } from "@/utils/csv";
import { downloadExcel } from "@/utils/excel";
import type { NewPageExample } from "../types/new-page-example";
import {
  newPageCsvHeader,
  newPageCsvRows,
  newPageCsvTemplate,
} from "../utils/new-page-csv";
import { NewPageImportDialog } from "./new-page-import-dialog";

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
  const [open, setOpen] = useState(false);
  // Dialog dipasang ulang setiap dibuka, agar mulai dari langkah pertama.
  const [session, setSession] = useState(0);

  const saveExcel = (filename: string, content: string[][]) =>
    downloadExcel(filename, newPageCsvHeader, content).catch(() =>
      toast.add({ title: "File Excel gagal dibuat. Coba lagi.", type: "error" }),
    );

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
            onClick={() => saveExcel("template-data.xlsx", newPageCsvTemplate)}
          >
            <FileSpreadsheetIcon />
            Unduh template Excel
          </DropdownMenuItem>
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
            Unduh template CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setSession(session + 1);
              setOpen(true);
            }}
          >
            <UploadIcon />
            Import data
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={rows.length === 0}
            onClick={() => saveExcel("data.xlsx", newPageCsvRows(rows))}
          >
            <DownloadIcon />
            Export Excel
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
      <NewPageImportDialog
        key={session}
        open={open}
        onOpenChange={setOpen}
        finalFocus={trigger}
        data={data}
        commit={commit}
      />
    </>
  );
}
