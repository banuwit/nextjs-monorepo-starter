"use client";

import { useState } from "react";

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
import { hasUnsavedChanges } from "@/hooks/use-unsaved-changes";

/** Konfirmasi sebelum isian yang belum disimpan dibuang. */
export function DiscardChangesDialog({
  open,
  onOpenChange,
  onDiscard,
}: {
  open: boolean;
  /** Dipanggil dengan `false` saat pengguna memilih lanjut mengedit. */
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Buang perubahan?</AlertDialogTitle>
          <AlertDialogDescription>
            Perubahan yang belum disimpan akan hilang.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Lanjut mengedit</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDiscard}>
            Buang perubahan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Untuk dialog form yang memasang `useUnsavedChanges`: pakai `requestClose` di semua jalan
 * keluar (Escape, klik di luar, ×, Batal) dan render `confirmDialog` di dalam dialog, di
 * luar `<form>`. Isi `dirty` bila halaman di belakang dialog bisa punya perubahan sendiri;
 * tanpa itu, perubahan di halaman ikut memicu konfirmasi.
 */
export function useConfirmClose(onClose: () => void, dirty?: boolean) {
  const [asking, setAsking] = useState(false);
  return {
    requestClose: () => {
      if (dirty ?? hasUnsavedChanges(window)) setAsking(true);
      else onClose();
    },
    confirmDialog: (
      <DiscardChangesDialog
        open={asking}
        onOpenChange={setAsking}
        onDiscard={() => {
          setAsking(false);
          onClose();
        }}
      />
    ),
  };
}
