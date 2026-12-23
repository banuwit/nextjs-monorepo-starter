# Pola halaman CRUD

Rules ini berlaku saat membuat atau mengubah halaman CRUD di frontend. Acuannya contoh [crud](../../../apps/frontend/src/features/crud/) yang memakai komponen global [components/crud](../../../apps/frontend/src/components/crud/), serta [PRD Tahap 1 §5.2](../../../apps/frontend/prd.md). Ikuti juga [Struktur folder](./structure-folder.md), [Panduan Data Grid](./data-grid.md), dan [Panduan Preferences](./preferences.md).

## Empat pilihan pola

Setiap resource memilih **satu** pola. Pola diatur lewat prop `pattern` pada `CrudResource`; jangan menyalin komponen pola ke fitur.

| Pola (`pattern`) | Route contoh         | Form create/edit/detail                                           | Cocok untuk                                                                          |
| ---------------- | -------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `page`           | `/crud/new-page`     | Halaman terpisah: `/new`, `/[id]`, `/[id]/edit`                   | Form panjang/bertahap, detail kaya, URL yang perlu dibagikan atau di-bookmark        |
| `dialog`         | `/crud/modal`        | Modal di atas daftar (`CrudDialog`, maks. `sm:max-w-lg`)          | Master data kecil (3–6 field), edit cepat tanpa pindah halaman                       |
| `sheet`          | `/crud/sheet`        | Panel overlay dari kanan (`CrudSheet`, maks. `sm:max-w-xl`)       | Form sedang/lebih tinggi dari modal, daftar tidak perlu tetap terlihat               |
| `inline`         | `/crud/panel-inline` | Panel tertanam di kanan daftar (`CrudInlinePanel`), tanpa overlay | Mengedit sambil membandingkan baris di daftar; pada mobile panel menggantikan daftar |

Pemetaan PRD: Users → `page`; Countries/Provinces/Cities → `dialog`; Menus → `sheet`; Parameters → `inline`. Halaman tersebut saat ini dihapus dari frontend (amendemen 21 Oktober 2026). Sesuai amendemen 29 Oktober 2026, halaman tersebut dibuat ulang pada milestone M4–M5 dengan data dari API dan database nyata, memakai `CrudResource` yang sama; sebelum milestone itu, jangan dibuat ulang. `/crud/*` tetap menjadi demo pola dengan data mock.

## Komponen global

| File                                                                                                                                                                                                                                                  | Tanggung jawab                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [crud-resource.tsx](../../../apps/frontend/src/components/crud/crud-resource.tsx)                                                                                                                                                                     | Controller: daftar, tombol Tambah, view/edit/delete, konfirmasi hapus, konfirmasi buang perubahan, notice `role="status"`, fokus kembali, render pola.                                                                                                                    |
| [crud-list.tsx](../../../apps/frontend/src/components/crud/crud-list.tsx)                                                                                                                                                                             | Daftar di atas `DataGridClient`, dibungkus `Card`, dengan konfigurasi seperti `/table/base`: kolom No, header sort, search kolom pertama, pagination `simple`, kolom Aksi di kanan, terpin hanya pada pola `inline` (prop `pinActions`). Pola `page` dan `dialog` memakai dropdown ikon ellipsis-vertical (Detail, Edit, Hapus) lewat prop `actionsMenu`; `sheet` dan `inline` tetap deretan tombol ikon. Aksi baris lewat context agar kolom stabil. Dengan `basePath`, Detail/Edit menjadi link ke route. |
| [crud-form.tsx](../../../apps/frontend/src/components/crud/crud-form.tsx)                                                                                                                                                                             | Form generik dari `fields` + `schema` Zod: validasi `safeParse`, fokus ke field invalid, `id`/`createdAt`/`updatedAt` otomatis, status pending.                                                                                                                           |
| [crud-page.tsx](../../../apps/frontend/src/components/crud/crud-page.tsx)                                                                                                                                                                             | Kerangka halaman (`AppBody` + `PageHeading` + `actions`) dan slot `sidePanel` beranimasi untuk pola inline.                                                                                                                                                               |
| [crud-dialog.tsx](../../../apps/frontend/src/components/crud/crud-dialog.tsx), [crud-sheet.tsx](../../../apps/frontend/src/components/crud/crud-sheet.tsx), [crud-inline-panel.tsx](../../../apps/frontend/src/components/crud/crud-inline-panel.tsx) | Wadah form untuk masing-masing pola. Boleh dipakai terpisah oleh fitur non-CRUD (contoh: `calendar`, `project`, `ai-chat`).                                                                                                                                               |

Komponen di `components/crud/` tidak boleh mengimpor `@/features/*`, `@/mocks/*`, atau endpoint tertentu. Data, kolom, form, dan aksi simpan/hapus dipasok fitur.

## Kontrak yang dipasok fitur

```tsx
<CrudResource<T extends { id; createdAt; updatedAt }>
  title="Parameter contoh"          // nama resource; dipakai di tombol, judul panel, notice
  heading="Modal"                   // opsional, <h1> halaman (default: title)
  pattern="page" | "dialog" | "sheet" | "inline"
  basePath="/crud/new-page"         // wajib untuk pattern="page" saja
  rows={data} ready={ready} error={error} reload={reload}
  columns={columns}                 // CrudColumn<T>[]: key, label, value, render?, width?; kolom pertama = kolom search
  label={(row) => row.key}          // teks identitas baris untuk aria-label & konfirmasi
  form={(props) => <ResourceForm {...props} />}
  onSave={(record, isNew, expectedUpdatedAt) => boolean}
  onDelete={(record) => boolean}
  deleteBlockedReason={(record) => string | undefined} // opsional; alasan baris belum boleh dihapus
  summary={<Ringkasan />}           // opsional, di antara judul dan daftar
  filterSlot={<SelectFilter … />}   // opsional; fitur menyaring `rows` sendiri
  filtersActive={boolean}           // teks daftar kosong saat filter aktif
  resetPageKey={filters}            // opsional; nilai filter fitur (string/number atau referensi stabil), kembali ke halaman 1 saat berubah
  moreFilters={<DateRangeFilter … />} // opsional; baris filter kedua di balik tombol ikon filter
  moreFiltersActive={number}        // jumlah filter aktif di moreFilters (badge tombol)
  pagination="simple" | "advance"   // default simple; dengan defaultPageSize, pageSizeOptions
  headerActions={<Button />}        // opsional; tombol di kiri Add New, mis. Import/Export
  rowMenuItems={(row) => <DropdownMenuItem />} // opsional; di antara Edit dan Hapus, hanya pola page/dialog
  galleryCard={(row, actions) => <Kartu />}    // opsional; menambah tombol Tabel/Grid
  cardHeader={<h2 />}               // opsional; bar di tepi atas kartu daftar
  searchPlaceholder="Cari key..."   // opsional; default `Cari <label kolom pertama>...`
  pinFirstColumn                    // opsional; kolom No dan kolom pertama tetap terlihat saat digulir ke samping (tidak di mobile)
  embedded                          // opsional; untuk dipasang di dalam halaman lain
/>
```

- `onSave`/`onDelete` mengembalikan `true` bila berhasil. Bila `false`, panel tetap terbuka dan pesan diambil dari `error`.
- `deleteBlockedReason` mengganti konfirmasi hapus dengan alasan penolakan dan satu tombol Tutup. Ini hanya tampilan: sumber data wajib menolak penghapusan yang sama (contoh: `crudExampleDeleteBlock` di `crud-examples-change.ts`, untuk parameter yang masih punya "Nilai per lingkungan").
- `expectedUpdatedAt` dipakai untuk deteksi konflik (data berubah di tab lain).
- Import data milik fitur, bukan komponen global. Contoh: `new-page-import-dialog.tsx` dan `utils/new-page-csv.ts` di `/crud/new-page` (template, file Excel atau CSV, atau tempel dari spreadsheet, pratinjau dengan kesalahan per baris, laporan kesalahan yang bisa diperbaiki lalu di-import lagi). Satu baris salah menahan seluruh import. Baca dan tulis file dengan `parseCsv`/`downloadCsv` dari `src/utils/csv.ts`; `toCsv` mengubah isian berawalan `=`, `+`, `-`, atau `@` menjadi teks agar tidak dijalankan Excel sebagai formula. Untuk Excel pakai `downloadExcel`/`readExcel` dari `src/utils/excel.ts`; `exceljs` baru dimuat saat dipakai. Isi file Excel diubah ke CSV dulu, sehingga pemeriksaannya sama. Hanya lembar pertama yang dibaca, dan `.xls` lama tidak didukung.
- Baris milik satu record (mis. daftar provinsi di form negara) memakai field `type: "rows"` dengan `renderRows: (control) => <CrudChildTable {...control} … />` dari `components/crud/crud-child-table.tsx`. Tambah, ubah, dan hapus baris hanya mengubah isian; semuanya tersimpan sebagai array bersama record saat form disimpan. Validasi per baris memakai `schema` baris; aturan antarbaris (mis. tidak boleh kembar) ditulis di schema record dengan `path: [namaField]`, sehingga pesannya tampil di bawah tabel. Untuk halaman detail pakai `readOnly`. Contoh: "Nilai per lingkungan" di `/crud/new-page`.
- Panel `dialog`, `sheet`, dan `inline` tercatat di alamat: `?panel=new`, `?panel=view&id=…`, `?panel=edit&id=…` (`crud-panel-url.ts`). Link bisa dibagikan, reload membuka panel yang sama, dan Back menutupnya; bila form dirty, Back meminta konfirmasi dulu. Jangan memakai parameter `panel` dan `id` untuk hal lain di halaman yang sama. Mode `embedded` tidak memakai alamat.
- Pencarian, urutan, halaman, dan tampilan daftar juga tercatat di alamat: `search`, `sortBy`, `sortOrder`, `page`, `pageSize`, `view` (`crud-list-url.ts`), kecuali pada mode `embedded`. Filter milik fitur disimpan fitur sendiri dengan `useUrlState` dari `src/hooks/use-url-state.ts` dan nama parameter lain; `parse` wajib memvalidasi nilainya. Contoh: `/crud/new-page` (`utils/new-page-filters.ts`).
- Tombol kembali (`backHref` di `CrudPage`/`PageHeading`) mengembalikan filter dan halaman terakhir di halaman induk. Untuk tombol atau link lain menuju daftar, pakai `useReturnHref(href)` dari `src/hooks/use-return-href.ts`.
- `embedded` menghilangkan `AppBody` dan judul halaman, dan memindahkan Add New serta `headerActions` ke toolbar daftar. Halaman pemakainya menyediakan `AppBody` dan `PageHeading`. Tidak tersedia untuk pola `inline`. Contoh: `/crud/tabs`.
- Tampilan Grid (`galleryCard`) memakai pencarian, filter, dan urutan yang sama dengan tabel, dengan 12 kartu per halaman (pilihan 12/24/48/96); pilihannya tercatat di alamat (`view=gallery`). `actions` adalah tombol aksi baris dan harus dirender di kartu. Contoh: `/crud/new-page`.
- `form` menerima `CrudFormProps<T>` (`layout`, `heading`, `record`, `onSave`, `onCancel`, `onDirty`, `error`). Teruskan semuanya ke `CrudForm` agar perilaku dirty/discard dan layout panel tetap bekerja.
- `CrudForm` menerima `schema`, `fields` (`text`, `email`, `password`, `number`, `date`, `textarea`, `select`, `multiselect`, `boolean`, `rows`), dan `defaults` tanpa `id`/`createdAt`/`updatedAt`. Opsi field: `dependsOn` (select bertingkat lewat `parent` opsi), `showIf`, `section` (judul kelompok di atas field; pasang pada field yang selalu tampil, bukan yang memakai `showIf`), `readOnly`, `wide` (lebar penuh di grid `fieldsClassName`), `format: "hex-color"` (pemilih warna `FormColorPicker`, disimpan sebagai `#rrggbb` atau `""`; contoh: `/crud/new-page`), `allowCustom` (multiselect). `select` memakai `FormSelect` (opsi boleh membawa `badgeColor`, warna hex dari data; contoh: "Lingkungan" di `/crud/new-page`), `date` memakai `FormDatePicker`, `multiselect` memakai `CrudSortableOptions` (disimpan sebagai string dipisah koma). `submitLabel` mengganti teks tombol simpan. Layout `sheet`/`dialog` (diteruskan `CrudResource`) menjaga footer tetap terlihat; `CrudDialog` menerima `wide` (`true`/`"xl"`) dan `fixedFrame`. Bila form butuh UI yang tidak tercakup `fields`, buat form fitur sendiri yang tetap memenuhi `CrudFormProps<T>`.

## Struktur file contoh

```text
src/app/(backoffice)/(documentation)/crud/
├── page.tsx                        # redirect ke /crud/new-page
├── modal/page.tsx                  # <ModalPage />
├── sheet/page.tsx                  # <SheetPage />
├── panel-inline/page.tsx           # <PanelInlinePage />
├── tabs/page.tsx                   # <TabsPage /> (CrudResource embedded per tab)
└── new-page/
    ├── page.tsx                    # <NewPageListPage />  (daftar)
    ├── new/page.tsx                # <NewPageRecordPage mode="create" />
    └── [id]/
        ├── page.tsx                # <NewPageRecordPage mode="view" id={id} />
        └── edit/page.tsx           # <NewPageRecordPage mode="edit" id={id} />

src/features/crud/                  # induk kelompok; tanpa folder standar
├── new-page/
│   ├── components/
│   │   ├── new-page-list-page.tsx   # daftar (pattern="page") → CrudResource
│   │   ├── new-page-record-page.tsx # halaman create/view/edit
│   │   ├── new-page-form.tsx        # fields + schema → CrudForm
│   │   └── new-page-columns.tsx     # kolom daftar
│   └── types/new-page-example.ts
├── modal/        # modal-page.tsx, modal-form.tsx, modal-columns.tsx, types/modal-example.ts
├── sheet/        # sheet-page.tsx, sheet-form.tsx, sheet-columns.tsx, types/sheet-example.ts
├── tabs/         # tabs-page.tsx, tabs-form.tsx, tabs-columns.tsx, types/tabs-example.ts
└── panel-inline/ # panel-inline-page.tsx, panel-inline-form.tsx, panel-inline-columns.tsx, types/panel-inline-example.ts
    # setiap varian memiliki lima folder standar (components, hooks, schemas, types, utils)

src/mocks/
├── crud-model.ts                   # crudSchemas (Zod) + MockEntity<T>
├── crud-examples.mock.ts           # data awal (salinan Parameter)
├── crud-examples-change.ts         # aturan save/delete: ID, konflik, key unik
└── use-crud-examples.ts            # hook localStorage: data, ready, error, reload, commit
```

Semua route memakai satu kelompok fitur `crud` (satu subfitur per pola, ditambah `tabs`, masing-masing berisi form, kolom, dan tipe sendiri) dan satu sumber data di `src/mocks/`, sehingga perubahan di satu pola terlihat di pola lain.

## Langkah membuat halaman CRUD baru

1. **Pilih pola** dari tabel di atas. Untuk `page`, siapkan juga route `new/`, `[id]/`, dan `[id]/edit/`.
2. **Buat fitur** `src/features/<resource>/` dengan lima folder standar.
3. **Schema dan tipe.** Selama frontend-only, gunakan/ tambahkan schema di `mocks/crud-model.ts` (`crudSchemas.<resource>`) dan tipe `MockEntity<"<resource>">`. Setelah API ada, schema berasal dari `packages/contracts`; schema khusus UI di `features/<resource>/schemas/<resource>-form.schema.ts`, tipe UI di `types/`.
4. **Sumber data (hook).** Kontrak hook: `{ data, ready, error, reload, commit }`. Saat ini contoh memakai hook mock di `src/mocks/`; saat API tersedia, buat `features/<resource>/hooks/use-<resource>.ts` berbasis TanStack Query yang memanggil `lib/api/endpoints/<resource>.ts`, lalu ganti sumber data tanpa mengubah komponen.
5. **Form.** `components/<resource>-form.tsx`: definisikan `fields` dan bungkus `CrudForm` dengan `schema` dan `defaults`.
6. **Daftar.** `components/<resource>-page.tsx` (`"use client"`): definisikan `columns` dan render `CrudResource` dengan pola terpilih. Kolom dengan `render` JSX tetap di `components/`; helper murni (format, mapper) di `utils/`.
7. **Pola page saja.** Buat `components/<resource>-record-page.tsx` dengan `CrudPage` untuk mode `create`/`view`/`edit`, mengikuti `NewPageRecordPage`: guard `useUnsavedChanges(dirty)` (klik link, termasuk tombol kembali dari `backHref`, otomatis meminta konfirmasi), tombol Batal memakai `useGuardedNavigate()`, state loading (`Skeleton`), data tidak ditemukan (`Empty`), error + tombol muat ulang, lalu `router.push` ke detail setelah simpan.
8. **Route.** `page.tsx` tipis dengan `metadata`; untuk `[id]`, `await params` lalu render dengan `key={id}`.
9. **Navigasi.** Daftarkan di `components/layout/app-navigation.tsx` dan `menu-search-tree.ts`.
10. **Verifikasi.** `pnpm --filter frontend check-types` dan `pnpm --filter frontend lint`, lalu cek manual: tambah, lihat, edit, hapus, validasi field, konfirmasi buang perubahan, konflik antar-tab, keyboard/fokus, mobile, light/dark.

## Perilaku yang tidak boleh hilang

- Validasi Zod di form dan lagi saat commit; pesan error per field dan fokus ke field invalid pertama.
- Konfirmasi sebelum hapus; konfirmasi sebelum menutup form yang dirty. Tombol "Add New" tidak bergantung pada status `ready` (tidak berkedip nonaktif saat load pertama); ia hanya dinonaktifkan saat panel terbuka pada pola `dialog`/`sheet`. Pada pola `inline` tombol tetap aktif saat panel terbuka dan mengganti isi panel dengan form tambah (dengan konfirmasi buang perubahan bila form dirty).
- Hapus tidak optimistis tanpa feedback; kegagalan ditampilkan lewat `error` dengan tombol "Coba muat ulang".
- Fokus dikembalikan ke pemicu setelah dialog/sheet/panel ditutup; aksi baris memiliki `aria-label` berisi `label(row)`.
- Pola inline: aksi baris lain saat form dirty meminta konfirmasi, lalu membuka baris yang dipilih. Menghapus record yang sedang terbuka menutup panelnya.
- Pola inline: panel `md:w-[min(28rem,45cqw)]` di kanan, menggantikan daftar di mobile, dan animasi menghormati reduced motion.
- Teks UI CRUD berbahasa Indonesia, mengikuti contoh.

## Yang tidak boleh dilakukan

- Menyalin `CrudResource`, `CrudList`, atau wadah pola ke fitur, atau membuat `features/*/patterns/`.
- Membuat empat versi komponen per pola untuk satu resource; gunakan prop `pattern`.
- Membentuk URL endpoint otomatis dari nama resource di komponen global; adapter data diberikan fitur.
- Menyimpan data CRUD baru di localStorage di luar pola hook mock yang ada, atau menganggap hook mock sebagai otorisasi server.
- Memakai `basePath` untuk pola selain `page`.

## Batasan saat ini

- `CrudList` memakai `DataGridClient` (mode client) karena data contoh ada di browser. Search hanya pada kolom pertama `columns` (search client bersifat per kolom), jadi taruh kolom identitas (key/nama) di urutan pertama. Filter tambahan dipasang lewat `filterSlot` (contoh: `/crud/new-page`). Mode `DataGridServer` belum tersedia lewat `CrudResource`; saat API tersedia, perluas `CrudList` alih-alih membuat tabel baru di fitur.
- Belum ada permissions (`create`/`update`/`delete`) pada `CrudResource`; PRD mensyaratkannya bersama auth server.
- Semua data adalah contoh di browser (localStorage); reload tidak menghapusnya, tetapi tidak ada sinkronisasi server.
