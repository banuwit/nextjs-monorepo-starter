"use client";

import { createContext, use, useMemo, useRef, type ReactNode } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  LayoutGridIcon,
  PencilIcon,
  TableIcon,
  Trash2Icon,
} from "lucide-react";

import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/components/data-grid/constants";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderSort } from "@/components/data-grid/data-grid-header-sort";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUrlState } from "@/hooks/use-url-state";
import { listStateParams, readListState } from "./crud-list-url";

/** Kelipatan 12, agar baris kartu terakhir penuh di grid 2, 3, maupun 4 kolom. */
const GALLERY_PAGE_SIZE = 12;
const GALLERY_PAGE_SIZE_OPTIONS = [12, 24, 48, 96];

export type CrudColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number | boolean;
  render?: (row: T) => ReactNode;
  width?: number;
};

/** `trigger` menerima fokus kembali; item menu sudah hilang saat dialognya ditutup. */
type RowAction<T> = (row: T, trigger: HTMLElement | null) => void;

type CrudListActions = {
  label: (row: { id: string }) => string;
  basePath?: string;
  actionsMenu: boolean;
  onView: RowAction<{ id: string }>;
  onEdit: RowAction<{ id: string }>;
  onDelete: RowAction<{ id: string }>;
  menuItems?: (row: { id: string }) => ReactNode;
};

// Aksi baris lewat context agar definisi kolom tetap stabil antar-render.
const CrudListActionsContext = createContext<CrudListActions | null>(null);

function CrudRowActions({ row }: { row: { id: string } }) {
  const actions = use(CrudListActionsContext);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  if (!actions) return null;
  const { label, basePath, actionsMenu, onView, onEdit, onDelete, menuItems } =
    actions;
  if (actionsMenu) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={menuTrigger}
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Aksi ${label(row)}`}
            />
          }
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
            {basePath ? (
              <>
                <DropdownMenuItem
                  render={<Link href={`${basePath}/${row.id}`} />}
                >
                  <EyeIcon />
                  Detail
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={<Link href={`${basePath}/${row.id}/edit`} />}
                >
                  <PencilIcon />
                  Edit
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem
                  onClick={() => onView(row, menuTrigger.current)}
                >
                  <EyeIcon />
                  Detail
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit(row, menuTrigger.current)}
                >
                  <PencilIcon />
                  Edit
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuGroup>
          {menuItems && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>{menuItems(row)}</DropdownMenuGroup>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDelete(row, menuTrigger.current)}
          >
            <Trash2Icon />
            Hapus
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  return (
    <div className="flex gap-1">
      {basePath ? (
        <>
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}`} />}
            aria-label={`Detail ${label(row)}`}
            title="Detail"
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}/edit`} />}
            aria-label={`Edit ${label(row)}`}
            title="Edit"
          >
            <PencilIcon />
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={(event) => onView(row, event.currentTarget)}
            aria-label={`Detail ${label(row)}`}
            title="Detail"
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(event) => onEdit(row, event.currentTarget)}
            aria-label={`Edit ${label(row)}`}
            title="Edit"
          >
            <PencilIcon />
          </Button>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={(event) => onDelete(row, event.currentTarget)}
        aria-label={`Hapus ${label(row)}`}
        title="Hapus"
      >
        <Trash2Icon />
      </Button>
    </div>
  );
}

export function CrudList<T extends { id: string }>({
  title,
  rows,
  columns,
  loading,
  label,
  onView,
  onEdit,
  onDelete,
  basePath,
  pinActions = false,
  actionsMenu = false,
  filterSlot,
  filtersActive = false,
  moreFilters,
  moreFiltersActive = 0,
  resetPageKey,
  pagination = "simple",
  defaultPageSize,
  pageSizeOptions,
  rowMenuItems,
  galleryCard,
  toolbarActions,
  cardHeader,
  searchPlaceholder,
  pinFirstColumn = false,
  inUrl = false,
}: {
  title: string;
  rows: T[];
  columns: CrudColumn<T>[];
  loading: boolean;
  label: (row: T) => string;
  onView: RowAction<T>;
  onEdit: RowAction<T>;
  onDelete: RowAction<T>;
  basePath?: string;
  /** Pin kolom Aksi di kanan, berguna saat daftar menyempit oleh panel inline. */
  pinActions?: boolean;
  /** Aksi baris dalam dropdown ikon ellipsis, bukan deretan tombol. */
  actionsMenu?: boolean;
  /** Kontrol filter tambahan di toolbar (mis. `SelectFilter`, `DateRangeFilter`); `rows` disaring oleh fitur. */
  filterSlot?: ReactNode;
  /** True bila filter di `filterSlot` aktif, untuk teks daftar kosong. */
  filtersActive?: boolean;
  /** Filter tambahan di baris sendiri, dibuka lewat tombol ikon filter; `rows` disaring oleh fitur. */
  moreFilters?: ReactNode;
  /** Jumlah filter aktif di `moreFilters`: badge di tombol dan teks daftar kosong. */
  moreFiltersActive?: number;
  /** State filter fitur: daftar kembali ke halaman 1 saat nilainya berganti. */
  resetPageKey?: unknown;
  /** Gaya pagination; default "simple". */
  pagination?: "simple" | "advance";
  /** Jumlah baris awal per halaman; default `PAGE_SIZE` grid. */
  defaultPageSize?: number;
  /** Pilihan jumlah baris di pagination advance. */
  pageSizeOptions?: number[];
  /** `DropdownMenuItem` tambahan di antara Edit dan Hapus; hanya tampil dengan `actionsMenu`. */
  rowMenuItems?: (row: T) => ReactNode;
  /**
   * Menambah tombol Tabel/Grid di toolbar. Menerima baris dan tombol aksinya, mengembalikan
   * satu kartu. Pencarian, filter, dan urutan sama dengan tabel; tiap halaman berisi 12 kartu.
   */
  galleryCard?: (row: T, actions: ReactNode) => ReactNode;
  /** Tombol di kanan toolbar. */
  toolbarActions?: ReactNode;
  /** Bar di tepi atas kartu daftar, di atas toolbar. */
  cardHeader?: ReactNode;
  /** Placeholder pencarian; default `Cari <label kolom pertama>...`. */
  searchPlaceholder?: string;
  /**
   * Pin kolom No dan kolom pertama di kiri agar tetap terlihat saat tabel digulir ke
   * samping. Tidak berlaku di mobile: kolom terpin akan menutup hampir seluruh layar.
   */
  pinFirstColumn?: boolean;
  /** Simpan pencarian, urutan, halaman, dan tampilan di alamat; hanya untuk satu daftar per halaman. */
  inUrl?: boolean;
}) {
  const [list, setList, listVersion] = useUrlState({
    enabled: inUrl,
    parse: (params) =>
      readListState(params, {
        sortKeys: columns.map((column) => column.key),
        gallery: !!galleryCard,
        pageSizes: {
          table: pageSizeOptions ?? PAGE_SIZE_OPTIONS,
          gallery: GALLERY_PAGE_SIZE_OPTIONS,
        },
      }),
    format: listStateParams,
  });
  const gridColumns = useMemo<ColumnDef<DataGridFeatures, T>[]>(
    () => [
      {
        id: "no",
        header: () => <DataGridHeader title="No" />,
        enableSorting: false,
        enableHiding: false,
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.store.state.pagination;
          const position = table
            .getRowModel()
            .rows.findIndex((item) => item.id === row.id);
          return (
            <span className="tabular-nums">
              {pageIndex * pageSize + position + 1}
            </span>
          );
        },
      },
      ...columns.map((config): ColumnDef<DataGridFeatures, T> => ({
        id: config.key,
        accessorFn: (row) => config.value(row),
        header: ({ column }) => (
          <DataGridHeaderSort column={column} title={config.label} />
        ),
        cell: ({ row }) => (
          <div
            className="max-w-72 truncate"
            style={config.width ? { minWidth: config.width } : undefined}
            title={String(config.value(row.original))}
          >
            {config.render
              ? config.render(row.original)
              : String(config.value(row.original))}
          </div>
        ),
      })),
      {
        id: "actions",
        header: () => <DataGridHeader title="Aksi" />,
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => <CrudRowActions row={row.original} />,
      },
    ],
    [columns],
  );
  const hasFilters = filtersActive || moreFiltersActive > 0;
  const searchColumn = columns[0];
  const isMobile = useIsMobile();
  const pinStart = pinFirstColumn && !isMobile && !!searchColumn;
  const gallery = !!galleryCard && list.view === "gallery";
  const basePageSize = gallery
    ? GALLERY_PAGE_SIZE
    : (defaultPageSize ?? PAGE_SIZE);
  const actions = {
    basePath,
    actionsMenu,
    label,
    onView,
    onEdit,
    onDelete,
    menuItems: rowMenuItems,
  } as CrudListActions;

  return (
    <section aria-label={`Daftar ${title}`} className="min-w-0">
      <Card>
        {cardHeader && (
          <div className="border-b px-(--card-spacing) pb-(--card-spacing)">
            {cardHeader}
          </div>
        )}
        <CardContent className="min-w-0">
          <CrudListActionsContext value={actions}>
            <DataGridClient
              // Pin dan tampilan awal hanya dibaca saat mount: pasang ulang saat berganti
              // ke/dari mobile dan saat alamat berubah dari luar daftar.
              key={`${pinStart ? "pinned" : "unpinned"}-${listVersion}`}
              defaultView={{
                columnFilters:
                  searchColumn && list.search
                    ? [{ id: searchColumn.key, value: list.search }]
                    : [],
                sorting: list.sort
                  ? [{ id: list.sort.key, desc: list.sort.desc }]
                  : [],
                pagination: {
                  pageIndex: list.page - 1,
                  pageSize: list.pageSize ?? basePageSize,
                },
              }}
              onViewChange={({ columnFilters, sorting, pagination }) =>
                setList({
                  ...list,
                  search: String(columnFilters[0]?.value ?? ""),
                  sort: sorting[0]
                    ? { key: sorting[0].id, desc: sorting[0].desc }
                    : null,
                  page: pagination.pageIndex + 1,
                  pageSize:
                    pagination.pageSize === basePageSize
                      ? null
                      : pagination.pageSize,
                })
              }
              columns={gridColumns}
              data={rows}
              getRowId={(row) => row.id}
              toolbar={
                searchColumn
                  ? {
                      searches: [
                        {
                          key: searchColumn.key,
                          placeholder:
                            searchPlaceholder ??
                            `Cari ${searchColumn.label.toLowerCase()}...`,
                        },
                      ],
                    }
                  : undefined
              }
              filterSlot={filterSlot}
              moreFilterSlot={moreFilters}
              moreFilterSlotActive={moreFiltersActive}
              resetPageKey={resetPageKey}
              actions={
                <>
                  {galleryCard && (
                    <ToggleGroup
                      aria-label="Tampilan daftar"
                      variant="outline"
                      spacing={0}
                      value={[list.view]}
                      onValueChange={([next]) => {
                        // Klik ulang pilihan aktif mengosongkan nilai; abaikan.
                        if (next === "table" || next === "gallery")
                          setList({
                            ...list,
                            view: next,
                            page: 1,
                            pageSize: null,
                          });
                      }}
                    >
                      <ToggleGroupItem
                        value="table"
                        aria-label="Tabel"
                        title="Tabel"
                      >
                        <TableIcon />
                      </ToggleGroupItem>
                      <ToggleGroupItem
                        value="gallery"
                        aria-label="Grid"
                        title="Grid"
                      >
                        <LayoutGridIcon />
                      </ToggleGroupItem>
                    </ToggleGroup>
                  )}
                  {toolbarActions}
                </>
              }
              renderBody={
                gallery
                  ? (galleryRows) => (
                      <ul
                        aria-label={`Grid ${title}`}
                        className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @3xl/main:grid-cols-3 @6xl/main:grid-cols-4"
                      >
                        {galleryRows.map((row) => (
                          <li key={row.id} className="min-w-0">
                            {galleryCard(row, <CrudRowActions row={row} />)}
                          </li>
                        ))}
                      </ul>
                    )
                  : undefined
              }
              loading={loading}
              pagination={pagination}
              defaultPageSize={basePageSize}
              pageSizeOptions={
                gallery ? GALLERY_PAGE_SIZE_OPTIONS : pageSizeOptions
              }
              showVisibilityToggle={false}
              showHeaderVisibilityToggle={false}
              defaultColumnPinning={{
                start: pinStart ? ["no", searchColumn.key] : [],
                end: pinActions ? ["actions"] : [],
              }}
              emptyTitle={
                hasFilters
                  ? `${title} tidak ditemukan`
                  : `Belum ada ${title.toLowerCase()}`
              }
              emptyDescription={
                hasFilters
                  ? "Ubah atau hapus filter."
                  : "Tambahkan data pertama Anda."
              }
              emptyFilteredTitle={`${title} tidak ditemukan`}
              emptyFilteredDescription="Coba kata kunci lain atau hapus pencarian."
            />
          </CrudListActionsContext>
        </CardContent>
      </Card>
    </section>
  );
}
