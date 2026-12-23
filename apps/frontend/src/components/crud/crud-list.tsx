"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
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

export type CrudColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number | boolean;
  render?: (row: T) => ReactNode;
  width?: number;
};

type CrudListActions = {
  label: (row: { id: string }) => string;
  basePath?: string;
  actionsMenu: boolean;
  onView: (row: { id: string }) => void;
  onEdit: (row: { id: string }) => void;
  onDelete: (row: { id: string }) => void;
  menuItems?: (row: { id: string }) => ReactNode;
};

// Aksi baris lewat context agar definisi kolom tetap stabil antar-render.
const CrudListActionsContext = createContext<CrudListActions | null>(null);

function CrudRowActions({ row }: { row: { id: string } }) {
  const actions = use(CrudListActionsContext);
  if (!actions) return null;
  const { label, basePath, actionsMenu, onView, onEdit, onDelete, menuItems } =
    actions;
  if (actionsMenu) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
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
                <DropdownMenuItem onClick={() => onView(row)}>
                  <EyeIcon />
                  Detail
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(row)}>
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
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(row)}>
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
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href={`${basePath}/${row.id}/edit`} />}
            aria-label={`Edit ${label(row)}`}
          >
            <PencilIcon />
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onView(row)}
            aria-label={`Detail ${label(row)}`}
          >
            <EyeIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(row)}
            aria-label={`Edit ${label(row)}`}
          >
            <PencilIcon />
          </Button>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(row)}
        aria-label={`Hapus ${label(row)}`}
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
  pagination = "simple",
  defaultPageSize,
  pageSizeOptions,
  rowMenuItems,
  galleryCard,
  toolbarActions,
  cardHeader,
}: {
  title: string;
  rows: T[];
  columns: CrudColumn<T>[];
  loading: boolean;
  label: (row: T) => string;
  onView: (row: T) => void;
  onEdit: (row: T) => void;
  onDelete: (row: T) => void;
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
   * satu kartu. Pencarian, filter, urutan, dan pagination sama dengan tabel.
   */
  galleryCard?: (row: T, actions: ReactNode) => ReactNode;
  /** Tombol di kanan toolbar. */
  toolbarActions?: ReactNode;
  /** Bar di tepi atas kartu daftar, di atas toolbar. */
  cardHeader?: ReactNode;
}) {
  const [view, setView] = useState("table");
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
              columns={gridColumns}
              data={rows}
              getRowId={(row) => row.id}
              toolbar={
                searchColumn
                  ? {
                      searches: [
                        {
                          key: searchColumn.key,
                          placeholder: `Cari ${searchColumn.label.toLowerCase()}...`,
                        },
                      ],
                    }
                  : undefined
              }
              filterSlot={filterSlot}
              moreFilterSlot={moreFilters}
              moreFilterSlotActive={moreFiltersActive}
              actions={
                <>
                  {galleryCard && (
                    <ToggleGroup
                      aria-label="Tampilan daftar"
                      variant="outline"
                      spacing={0}
                      value={[view]}
                      onValueChange={([next]) => {
                        // Klik ulang pilihan aktif mengosongkan nilai; abaikan.
                        if (next) setView(next);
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
                galleryCard && view === "gallery"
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
              defaultPageSize={defaultPageSize}
              pageSizeOptions={pageSizeOptions}
              showVisibilityToggle={false}
              showHeaderVisibilityToggle={false}
              defaultColumnPinning={{
                start: [],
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
