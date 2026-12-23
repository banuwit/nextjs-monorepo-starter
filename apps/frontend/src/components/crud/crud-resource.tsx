"use client";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { DiscardChangesDialog } from "@/components/discard-changes-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { CrudDialog } from "./crud-dialog";
import { CrudInlinePanel } from "./crud-inline-panel";
import { CrudPage } from "./crud-page";
import { panelSearch, readPanel } from "./crud-panel-url";
import { CrudSheet } from "./crud-sheet";
import { CrudList, type CrudColumn } from "./crud-list";
import type { CrudFormProps, CrudRecord } from "./crud-form";

type Panel<T> = { mode: "create" } | { mode: "view" | "edit"; record: T };

const panelTarget = <T extends CrudRecord>(panel: Panel<T> | null) =>
  panel && "record" in panel
    ? { mode: panel.mode, id: panel.record.id }
    : panel;

/** Mengganti panel di alamat; entri riwayat baru hanya saat panel dibuka dari daftar. */
function writePanelUrl<T extends CrudRecord>(
  panel: Panel<T> | null,
  how: "push" | "replace",
) {
  const { pathname, search, hash } = window.location;
  const url = pathname + panelSearch(search, panelTarget(panel)) + hash;
  // Tanda bahwa daftar ada tepat di belakang entri ini, jadi menutup panel cukup mundur.
  const crudPanel =
    how === "push" || (!!panel && !!window.history.state?.crudPanel);
  window.history[how === "push" ? "pushState" : "replaceState"](
    { crudPanel },
    "",
    url,
  );
}

export function CrudResource<T extends CrudRecord>({
  title,
  heading,
  pattern,
  basePath,
  rows,
  ready,
  error,
  reload,
  columns,
  label,
  form,
  onSave,
  onDelete,
  deleteBlockedReason,
  summary,
  filterSlot,
  filtersActive,
  moreFilters,
  moreFiltersActive,
  resetPageKey,
  pagination,
  defaultPageSize,
  pageSizeOptions,
  rowMenuItems,
  galleryCard,
  cardHeader,
  searchPlaceholder,
  pinFirstColumn,
  headerActions,
  embedded = false,
}: {
  title: string;
  heading?: string;
  basePath?: string;
  rows: T[];
  ready: boolean;
  error: string;
  reload: () => void;
  columns: CrudColumn<T>[];
  label: (row: T) => string;
  form: (props: CrudFormProps<T>) => ReactNode;
  onSave: (record: T, isNew: boolean, expectedUpdatedAt?: string) => boolean;
  onDelete: (record: T) => boolean;
  /**
   * Alasan data ini belum boleh dihapus, mis. "Masih punya 3 cabang."; `undefined` bila boleh.
   * Dialog hapus lalu hanya menampilkan alasannya. `onDelete` tetap harus menolak sendiri.
   */
  deleteBlockedReason?: (record: T) => string | undefined;
  /** Konten di antara judul halaman dan daftar, mis. deretan angka ringkas. */
  summary?: ReactNode;
  /** Tombol lain di kiri Add New, mis. Export. */
  headerActions?: ReactNode;
} & (
  | {
      pattern: "page" | "dialog" | "sheet";
      /**
       * Untuk dipasang di dalam halaman lain (mis. satu tab): tanpa `AppBody` dan judul
       * halaman; Add New dan `headerActions` pindah ke toolbar daftar.
       */
      embedded?: boolean;
    }
  | { pattern: "inline"; embedded?: never }
) &
  Pick<
    ComponentProps<typeof CrudList<T>>,
    | "filterSlot"
    | "filtersActive"
    | "moreFilters"
    | "moreFiltersActive"
    | "resetPageKey"
    | "pagination"
    | "defaultPageSize"
    | "pageSizeOptions"
    | "rowMenuItems"
    | "galleryCard"
    | "cardHeader"
    | "searchPlaceholder"
    | "pinFirstColumn"
  >) {
  const [panel, setPanel] = useState<Panel<T> | null>(null);
  // Datanya dipertahankan saat dialog menutup, supaya isinya tidak berganti di tengah animasi.
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  useUnsavedChanges(dirty);
  // Panel tujuan bila konfirmasi buang perubahan dipicu Add New atau aksi baris (inline).
  const [nextPanel, setNextPanel] = useState<Panel<T> | null>(null);
  // Memasang ulang form walau panel tujuan sama dengan yang baru dibuang.
  const [discards, setDiscards] = useState(0);
  const [notice, setNotice] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const deleteTrigger = useRef<HTMLElement | null>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  // Pemicu bisa sudah hilang, mis. barisnya dihapus.
  const focusTarget = () =>
    returnFocus.current?.isConnected ? returnFocus.current : newButton.current;
  useEffect(() => {
    if (panel || pattern !== "inline" || !returnFocus.current) return;
    (returnFocus.current.isConnected
      ? returnFocus.current
      : newButton.current
    )?.focus();
  }, [panel, pattern]);
  // Beberapa daftar `embedded` bisa berbagi satu halaman, jadi panelnya tidak masuk alamat.
  const inUrl = pattern !== "page" && !embedded;
  function show(next: Panel<T>) {
    if (inUrl) writePanelUrl(next, panel ? "replace" : "push");
    setPanel(next);
  }
  // Alamat berubah tanpa lewat tombol di halaman: link dibuka, Back, atau Forward.
  const pathname = usePathname();
  const syncPanel = useEffectEvent(() => {
    // Back ke halaman lain: halaman ini segera dilepas, jangan sentuh alamat barunya.
    if (window.location.pathname !== pathname) return;
    const target = readPanel(window.location.search);
    const current = panelTarget(panel);
    if (panelSearch("", target) === panelSearch("", current)) return;
    const record =
      target && "id" in target
        ? rows.find((row) => row.id === target.id)
        : undefined;
    const next: Panel<T> | null = !target
      ? null
      : "id" in target
        ? record
          ? { mode: target.mode, record }
          : null
        : target;
    if (dirty) {
      // Browser sudah berpindah; kembalikan alamat form sampai pengguna memilih.
      writePanelUrl(panel, "push");
      setNextPanel(next);
      setDiscard(true);
      return;
    }
    if (target && !next) {
      writePanelUrl(null, "replace");
      setNotice(`${title} tidak ditemukan. Mungkin sudah dihapus.`);
    }
    if (next) returnFocus.current = newButton.current;
    setPanel(next);
  });
  useEffect(() => {
    if (!inUrl || !ready) return;
    const onPopState = () => syncPanel();
    const initial = setTimeout(onPopState);
    window.addEventListener("popstate", onPopState);
    return () => {
      clearTimeout(initial);
      window.removeEventListener("popstate", onPopState);
    };
  }, [inUrl, ready]);
  function open(next: Panel<T>, trigger: HTMLElement | null) {
    returnFocus.current = trigger;
    if (dirty) {
      setNextPanel(next);
      setDiscard(true);
      return;
    }
    reload();
    setDirty(false);
    show(next);
  }
  function dismiss() {
    setDirty(false);
    setPanel(null);
    if (!inUrl || !readPanel(window.location.search)) return;
    if (window.history.state?.crudPanel) {
      // Daftar di pola inline tetap bisa disaring saat panel terbuka; bawa hasilnya ke entri di belakang.
      const { pathname: path, search } = window.location;
      const listUrl = path + panelSearch(search, null);
      window.addEventListener(
        "popstate",
        () => window.history.replaceState(null, "", listUrl),
        { once: true },
      );
      window.history.back();
    }
    else writePanelUrl(null, "replace");
  }
  function close() {
    setNextPanel(null);
    if (dirty) setDiscard(true);
    else dismiss();
  }
  // Baris terbaru, bukan salinan saat dialog dibuka: tab lain bisa sudah mengubahnya.
  const deleteTarget =
    rows.find((row) => row.id === pendingDelete?.id) ?? pendingDelete;
  const blockedReason = deleteTarget
    ? deleteBlockedReason?.(deleteTarget)
    : undefined;
  const panelTitle = `${panel?.mode === "create" ? "Tambah" : panel?.mode === "edit" ? "Edit" : "Detail"} ${title.toLowerCase()}`;
  const panelDescription =
    panel?.mode === "view"
      ? "Informasi lengkap data yang dipilih."
      : "Lengkapi informasi berikut. Tanda * wajib diisi.";
  const content =
    panel?.mode === "view" ? (
      <div className="flex flex-col gap-6">
        <dl className="grid gap-4">
          {columns.map((column) => (
            <div key={column.key} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{column.label}</dt>
              <dd className="break-words text-sm">
                {column.render
                  ? column.render(panel.record)
                  : String(column.value(panel.record))}
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs text-muted-foreground">
              Terakhir diperbarui
            </dt>
            <dd className="text-sm">
              {new Date(panel.record.updatedAt).toLocaleString("id-ID")}
            </dd>
          </div>
        </dl>
        <Button
          className={
            pattern === "inline"
              ? "min-h-11 touch-manipulation md:min-h-8"
              : undefined
          }
          onClick={() => show({ mode: "edit", record: panel.record })}
        >
          Edit {title.toLowerCase()}
        </Button>
      </div>
    ) : panel ? (
      form({
        layout:
          pattern === "inline"
            ? "panel"
            : pattern === "sheet"
              ? "sheet"
              : pattern === "dialog"
                ? "dialog"
                : "default",
        heading: panelTitle,
        record: panel.mode === "edit" ? panel.record : undefined,
        onSave: (record, original) => {
          if (!onSave(record, panel.mode === "create", original?.updatedAt))
            return false;
          setNotice(`${title} “${label(record)}” berhasil disimpan.`);
          dismiss();
          return true;
        },
        onCancel: close,
        onDirty: () => setDirty(true),
        error,
      })
    ) : null;
  const addActions = (
    <>
      {headerActions}
      {pattern === "page" ? (
        <Button
          ref={newButton}
          nativeButton={false}
          render={<Link href={`${basePath}/new`} />}
        >
          <PlusIcon data-icon="inline-start" />
          Add New
        </Button>
      ) : (
        <Button
          ref={newButton}
          disabled={pattern !== "inline" && !!panel}
          onClick={() => {
            if (dirty || panel?.mode !== "create")
              open({ mode: "create" }, newButton.current);
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Add New
        </Button>
      )}
    </>
  );
  const body = (
    <>
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            {error}
            <Button variant="outline" size="sm" onClick={reload}>
              Coba muat ulang
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <p
        role="status"
        className={notice ? "text-sm text-primary-text" : "sr-only"}
      >
        {notice}
      </p>
      {summary}
      <CrudList
        title={title}
        rows={ready ? rows : []}
        columns={columns}
        loading={!ready && !error}
        label={label}
        basePath={basePath}
        pinActions={pattern === "inline"}
        filterSlot={filterSlot}
        filtersActive={filtersActive}
        moreFilters={moreFilters}
        moreFiltersActive={moreFiltersActive}
        resetPageKey={resetPageKey}
        pagination={pagination}
        defaultPageSize={defaultPageSize}
        pageSizeOptions={pageSizeOptions}
        rowMenuItems={rowMenuItems}
        galleryCard={galleryCard}
        cardHeader={cardHeader}
        searchPlaceholder={searchPlaceholder}
        pinFirstColumn={pinFirstColumn}
        inUrl={!embedded}
        toolbarActions={embedded ? addActions : undefined}
        actionsMenu={pattern === "page" || pattern === "dialog"}
        onView={(row, trigger) => open({ mode: "view", record: row }, trigger)}
        onEdit={(row, trigger) => open({ mode: "edit", record: row }, trigger)}
        onDelete={(row, trigger) => {
          deleteTrigger.current = trigger;
          reload();
          setPendingDelete(row);
          setDeleteOpen(true);
        }}
      />
      {pattern === "dialog" && (
        <CrudDialog
          open={!!panel}
          onOpenChange={(open) => {
            if (!open) close();
          }}
          title={panelTitle}
          description={panelDescription}
          finalFocus={focusTarget}
          // Form menjaga footer tetap terlihat; detail bergulir sebagai satu body.
          fixedFrame={panel?.mode !== "view"}
        >
          <div
            className={
              panel?.mode === "view"
                ? undefined
                : "flex min-h-0 flex-1 flex-col"
            }
            key={
              panel?.mode +
              (panel && "record" in panel ? panel.record.id : "new")
            }
          >
            {content}
          </div>
        </CrudDialog>
      )}
      {pattern === "sheet" && (
        <CrudSheet
          open={!!panel}
          onOpenChange={(open) => {
            if (!open) close();
          }}
          title={panelTitle}
          description={panelDescription}
          finalFocus={focusTarget}
        >
          <div
            className={
              panel?.mode === "view"
                ? "overflow-y-auto p-6"
                : "flex min-h-0 flex-1 flex-col"
            }
            key={
              panel?.mode +
              (panel && "record" in panel ? panel.record.id : "new")
            }
          >
            {content}
          </div>
        </CrudSheet>
      )}
      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      >
        <AlertDialogContent
          finalFocus={() =>
            deleteTrigger.current?.isConnected
              ? deleteTrigger.current
              : newButton.current
          }
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {blockedReason
                ? `“${deleteTarget ? label(deleteTarget) : ""}” tidak dapat dihapus`
                : `Hapus ${title.toLowerCase()}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {blockedReason ??
                `“${deleteTarget ? label(deleteTarget) : ""}” akan dihapus dari browser ini.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && !blockedReason && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>
              {blockedReason ? "Tutup" : "Batal"}
            </AlertDialogCancel>
            {!blockedReason && (
              <Button
                variant="destructive"
                onClick={() => {
                  // `deleteOpen`: klik kedua saat dialog menutup tidak menghapus lagi.
                  if (deleteOpen && pendingDelete && onDelete(pendingDelete)) {
                    setNotice(`${title} berhasil dihapus.`);
                    setDeleteOpen(false);
                    // Detail/form data yang baru dihapus ikut ditutup.
                    if (
                      panel &&
                      "record" in panel &&
                      panel.record.id === pendingDelete.id
                    )
                      dismiss();
                  }
                }}
              >
                Hapus
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <DiscardChangesDialog
        open={discard}
        onOpenChange={setDiscard}
        onDiscard={() => {
          setDiscard(false);
          if (nextPanel) {
            setDirty(false);
            show(nextPanel);
            setNextPanel(null);
            setDiscards((count) => count + 1);
          } else dismiss();
        }}
      />
    </>
  );
  if (embedded)
    return <div className="flex min-w-0 flex-col gap-4">{body}</div>;
  return (
    <CrudPage
      title={heading ?? title}
      sidePanel={
        pattern === "inline" && panel ? (
          <CrudInlinePanel
            title={panelTitle}
            actions={
              panel.mode === "view" ? (
                <Button variant="outline" onClick={close}>
                  Batal
                </Button>
              ) : undefined
            }
          >
            <div
              className={
                panel.mode === "view" ? "p-4 md:p-6" : "h-full min-h-0"
              }
              key={`${discards}:${panel.mode}:${"record" in panel ? panel.record.id : "new"}`}
            >
              {content}
            </div>
          </CrudInlinePanel>
        ) : undefined
      }
      actions={addActions}
    >
      {body}
    </CrudPage>
  );
}
