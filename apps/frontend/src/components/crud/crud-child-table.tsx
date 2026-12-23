"use client";

import { useRef, useState, type ReactNode } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { z } from "zod";

import { useConfirmClose } from "@/components/discard-changes-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";

import { CrudDialog } from "./crud-dialog";
import {
  CrudForm,
  type CrudField,
  type CrudRecord,
  type CrudRowsControl,
} from "./crud-form";

export type CrudChildColumn<Row> = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
};

type CrudChildTableProps<Row extends CrudRecord> = Partial<CrudRowsControl> & {
  /** Nama satu baris, mis. "provinsi"; dipakai di tombol, judul dialog, dan konfirmasi. */
  childLabel: string;
  columns: CrudChildColumn<Row>[];
  /** Teks identitas baris untuk aria-label dan konfirmasi hapus. */
  rowLabel: (row: Row) => string;
  emptyText?: string;
} & (
    | { readOnly: true; fields?: never; schema?: never; defaults?: never }
    | {
        readOnly?: false;
        fields: CrudField<Row>[];
        schema: z.ZodType<Row>;
        defaults: Omit<Row, keyof CrudRecord>;
      }
  );

/**
 * Baris milik satu record, mis. daftar provinsi di form negara. Dipasang di `CrudForm` lewat
 * field `type: "rows"`: tambah, ubah, dan hapus hanya mengubah isian form, lalu tersimpan
 * bersama record-nya. Dengan `readOnly`, hanya menampilkan `defaultRows`.
 */
export function CrudChildTable<Row extends CrudRecord>({
  id,
  name,
  labelledBy,
  describedBy,
  defaultRows,
  disabled,
  onChange,
  childLabel,
  columns,
  rowLabel,
  emptyText = "Belum ada data.",
  ...config
}: CrudChildTableProps<Row>) {
  const [draft, setDraft] = useState(() => (defaultRows ?? []) as Row[]);
  const rows = config.readOnly ? ((defaultRows ?? []) as Row[]) : draft;
  // The row stays set while a dialog animates out, so its text does not change midway.
  const [editing, setEditing] = useState<Row>();
  const [formOpen, setFormOpen] = useState(false);
  // Remounts the form on every opening, also while the previous one still animates out.
  const [session, setSession] = useState(0);
  const [deleting, setDeleting] = useState<Row>();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const editable = !config.readOnly;

  useUnsavedChanges(dirty);
  const close = () => {
    setDirty(false);
    setFormOpen(false);
  };
  const { requestClose, confirmDialog } = useConfirmClose(close, dirty);

  function openForm(row?: Row) {
    setEditing(row);
    setSession((current) => current + 1);
    setFormOpen(true);
  }

  function change(next: Row[]) {
    setDraft(next);
    onChange?.();
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {name && <input type="hidden" name={name} value={JSON.stringify(rows)} />}
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <div className="max-h-64 overflow-auto rounded-lg border">
          <Table aria-labelledby={labelledBy}>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.key}>{column.label}</TableHead>
                ))}
                {editable && (
                  <TableHead className="w-0">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell key={column.key}>{column.render(row)}</TableCell>
                  ))}
                  {editable && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={disabled}
                          aria-label={`Edit ${rowLabel(row)}`}
                          onClick={() => openForm(row)}
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={disabled}
                          aria-label={`Hapus ${rowLabel(row)}`}
                          onClick={() => {
                            setDeleting(row);
                            setDeleteOpen(true);
                          }}
                        >
                          <Trash2Icon className="text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {!config.readOnly && (
        <>
          <Button
            ref={addButton}
            id={id}
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            disabled={disabled}
            aria-describedby={describedBy}
            onClick={() => openForm()}
          >
            <PlusIcon data-icon="inline-start" />
            Tambah {childLabel}
          </Button>
          {/* React events bubble through portals: without this, the row's form would also
              submit and dirty the form around the table. */}
          <div
            className="contents"
            onSubmit={(event) => event.stopPropagation()}
            onChange={(event) => event.stopPropagation()}
          >
            <CrudDialog
              open={formOpen}
              onOpenChange={(open) => {
                if (!open) requestClose();
              }}
              title={`${editing ? "Edit" : "Tambah"} ${childLabel}`}
              description="Ikut tersimpan saat form utama disimpan."
              fixedFrame
            >
              <CrudForm<Row>
                key={session}
                layout="dialog"
                record={editing}
                schema={config.schema}
                fields={config.fields}
                defaults={config.defaults}
                submitLabel={editing ? "Terapkan" : "Tambah"}
                onDirty={() => setDirty(true)}
                onCancel={requestClose}
                onSave={(record, original) => {
                  change(
                    original
                      ? rows.map((row) =>
                          row.id === original.id ? record : row,
                        )
                      : [...rows, record],
                  );
                  close();
                  return true;
                }}
              />
              {confirmDialog}
            </CrudDialog>
          </div>
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            {/* The row's own button is gone after a delete. */}
            <AlertDialogContent finalFocus={addButton}>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus {childLabel}?</AlertDialogTitle>
                <AlertDialogDescription>
                  “{deleting && rowLabel(deleting)}” dihapus dari daftar saat
                  form utama disimpan.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    change(rows.filter((row) => row.id !== deleting?.id));
                    setDeleteOpen(false);
                  }}
                >
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
