# Panduan Preferences

Panduan ini berlaku saat membuat atau mengubah halaman frontend, dashboard shell, tema, dan fitur Preferences. Ikuti juga [panduan repositori](../../../AGENTS.md) dan keputusan yang dikunci dalam [PRD Tahap 1](../../../apps/frontend/prd.md). Perilaku di bawah mengikuti implementasi saat ini.

## Cara pemakaian

1. Buka dashboard, lalu klik tombol ikon **Preferences** di header, tepat di kiri tombol ikon tema, untuk membuka popover di bawahnya. Tombol ini tersedia di semua gaya sidebar (Sidebar, Inset, Floating, Header, Multi). Tombol Preferences di dashboard Finance membuka popover yang sama.
2. Pilih font, warna, layout, gaya sidebar, radius, atau skala. Perubahan langsung diterapkan tanpa tombol simpan.
3. Gunakan tombol ikon tema di header, di kanan tombol Preferences, untuk mengganti mode terang/gelap.
4. Klik **Restore Defaults** untuk mengembalikan seluruh pilihan dalam panel ke nilai bawaan. Mode terang/gelap tetap mengikuti pilihan sebelumnya.

| Pengaturan     | Pilihan                                                    | Bawaan     | Efek                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Theme | Default, Glassmorphism | Default | Glassmorphism membuat permukaan tembus pandang dan blur di atas latar Primary Color. |
| Blur, Glass opacity | 0–40px (langkah 2), 40–95% (langkah 5) | 16px, 65% | Dua slider, hanya tampil saat Theme Glassmorphism. |
| Heading Font, Body Font | Geist, Inter, Nunito, Roboto, DM Sans, Poppins, Raleway, Manrope, Plus Jakarta Sans | Geist | Mengubah font judul dan font sans aplikasi secara terpisah. |
| Primary Color | WIT (merah merek), 26 palet Tailwind (Red sampai Rose, serta kelompok abu-abu seperti Slate dan Neutral) | Blue | Mengubah warna utama, teks pendamping, dan focus ring. |
| Sidebar Color | Semua warna utama, White | Neutral | Mengubah latar sidebar dan warna teks yang terkait. White mengikuti mode terang/gelap. |
| Header Color | Semua warna utama, White | White | Mengubah latar header dan kontras teks/kontrolnya. White mengikuti mode terang/gelap. |
| App Body Color | Semua warna utama                                          | Neutral    | Mengubah seluruh latar shell dashboard pada semua gaya navigasi.                                                                                                          |
| Page Layout    | Centered, Full Width                                       | Full Width | Centered membatasi lebar `AppBody` sampai `75rem`; Full Width memakai ruang tersedia.                                                                                     |
| Sidebar Style  | Sidebar, Inset, Floating, Header, Multi                    | Sidebar    | Mengubah varian navigasi. Header memakai menubar di bawah header pada desktop; Multi memakai rail group + panel menu; di mobile semua gaya memakai bar navigasi bawah. |
| Border Radius  | None, Small, Medium, Large                                 | Medium     | Mengubah token radius dasar menjadi `0`, `0.375rem`, `0.625rem`, atau `1rem`.                                                                                             |
| Scale          | Small, Medium, Large                                       | Medium     | Mengubah ukuran font root menjadi `87.5%`, `100%`, atau `112.5%`, sehingga ukuran berbasis `rem` ikut berubah.                                                            |

Warna utama, sidebar, header, dan app body dapat dipilih secara independen. Warna chart tidak ikut diubah. Latar shell dashboard memakai shade 50 pada mode terang dan shade 950 pada mode gelap; pilihan WIT memakai abu-abu kanvas WIT. Merah WIT (`#c9141b`) lebih gelap dari merah logo (`#ed1c24`) agar teks putih di atasnya lolos kontras AA. `AppBody` transparan agar warna shell tidak tertumpuk. Pada gaya Inset, latar di belakang sidebar mengikuti Sidebar Color. Pada gaya Floating, latar di belakang sidebar dan header memakai warna visual app body yang sama; pembungkus sticky header menutup konten yang bergulir di celah atas. Permukaan header tetap memakai Header Color, dengan radius seperti sidebar, tanpa bayangan.

### Tema Glassmorphism

Seluruh aturannya berada di satu blok di akhir `globals.css`, hanya aktif saat `<html data-theme-style="glass">` dan hanya di layar (bukan cetak). Komponen tidak diubah: token permukaan (`--card`, `--popover`, `--background`, …) diganti menjadi warna tembus pandang.

- Pakai token warna biasa di halaman baru; tema ini mengikuti sendiri. Jangan menulis `backdrop-filter` di fitur.
- Lapisan yang harus menutup konten di bawahnya (`sticky`, `fixed`, atau `absolute` dengan `bg-background`/`bg-muted`/`bg-card`) otomatis menjadi padat. Untuk elemen lain, pasang `data-glass="solid"`.
- Jangan memasang `backdrop-filter` langsung pada kartu: elemen `position: fixed` di dalamnya, termasuk kartu yang sedang digeser di Board, akan salah posisi.

### Content Security Policy

`src/proxy.ts` mengirim CSP dengan nonce baru di setiap permintaan; aturannya di `src/lib/csp.ts`. Nonce dibaca di root layout, sehingga semua halaman dirender per permintaan.

- Script inline harus memakai nonce itu. Script tanpa nonce ditolak browser.
- Sumber luar baru (font, tile peta, API) harus didaftarkan di `lib/csp.ts` pada directive yang sesuai.
- `src/instrumentation-client.ts` mematikan pemakaian `new Function` di Zod, karena CSP produksi melarang `eval`.
- `next.config.js` mengirim `X-Robots-Tag: noindex, nofollow` di semua halaman, karena starter ini untuk aplikasi internal. Hapus baris itu bila halaman harus muncul di mesin pencari.
- Setelah mengubah CSP, uji dengan `next build` lalu `next start`. Mode dev mengizinkan `unsafe-eval`, sehingga pelanggaran bisa tidak terlihat.

### Pencarian, breadcrumb, dan menu akun

- **Pencarian menu**: di desktop berada di sidebar, di bawah pemilih tim (gaya Multi: di atas menu layer 2, mencari di semua group). `SidebarMenuSearch` memfilter menu di bawahnya langsung saat diketik; Enter membuka hasil pertama, Escape atau × mengosongkan. ⌘K, atau ikon saat sidebar diciutkan, membuka dialog pencarian. Gaya Header tidak punya sidebar, jadi memakai `MenuSearch` di header. Pasang salah satu saja pada satu waktu; dua yang terpasang membuat ⌘K membuka dialog ganda.
- **Breadcrumb**: di desktop berada di header semua gaya. `PageHeading` meneruskan `currentPage` ke header lewat `BreadcrumbProvider`, dan menampilkan breadcrumb sendiri di atas judul hanya di mobile (induk terdekat) dan di dalam floating window.
- **Menu akun**: di desktop berada di footer sidebar (gaya Multi: di bawah rail). Gaya Header dan mobile menaruhnya di header.
- **Notifikasi**: tombol lonceng di header semua gaya, di kanan tombol ikon tema. Komponen shell menerimanya lewat prop `notifications` dari layout, bukan mengimpor fitur. Data dari `notification.mock.ts`; status baca disimpan di localStorage (`workspace-notifications-read-v1`).

Pada gaya Header, sidebar dan trigger tidak ditampilkan di desktop. Menubar navigasi yang ringkas berada pada baris kedua di bawah header: putih dengan teks gelap pada mode terang, memakai warna Card dan teks terang pada mode gelap, terlepas dari Header Color. Border header sidebar, header gaya Header, dan menubar mengikuti warna garis Card. Search menu berada di header di kiri tombol Preferences, tombol ikon tema, dan menu akun. Di mobile, baris menubar disembunyikan dan diganti bar navigasi bawah. Tombol Preferences berada di kiri tombol ikon tema, dan tombol ikon tema berada tepat di kiri menu akun.

Pada gaya Multi, tata letak desktop mengikuti pola app shell dua layer. Layer 1 adalah rail ikon selebar `3rem` di sisi kiri yang menyatu dengan bingkai berwarna Sidebar Color; isinya logo, satu ikon per group menu (Page, Documentation, Playground), dan avatar menu akun di bawah. Header, layer 2, dan konten berada di dalam satu kartu inset bersudut membulat. Header membentang di atas layer 2 dan konten, berisi Team Switcher tanpa logo (logo sudah ada di rail), breadcrumb, serta tombol Preferences dan tombol ikon tema; tidak ada trigger sidebar di desktop. Layer 2 adalah panel selebar `16rem` di bawah header yang menampilkan Search menu, menu level 1, sub menu level 2, dan level 3 bila ada dari group aktif, memakai `NavMain` yang sama dengan gaya Sidebar; latarnya mengikuti Header Color dengan kontras teks seperti header. Group aktif mengikuti route. Klik ikon rail hanya mengganti isi layer 2 tanpa berpindah halaman; halaman berpindah saat menu di layer 2 diklik, lalu group kembali mengikuti route aktif. Layer 2 selalu tampil di desktop dan tidak dapat di-collapse. Di mobile, rail dan panel disembunyikan dan diganti bar navigasi bawah; menu akun pindah ke header. Komponen Multi membungkus `AppSidebar` dan `AppSidebarHeader` di layout: saat Multi aktif keduanya tidak di-mount, sedangkan gaya lain merendernya apa adanya.

### Navigasi bawah di mobile

Di bawah `md`, semua gaya memakai [MobileNavigationMenu](../../../apps/frontend/src/components/layout/mobile-navigation-menu.tsx): Dashboard, Search, Account, dan More (drawer berisi seluruh menu dan Log out; menu bertingkat membuka drawer berikutnya). Warnanya mengikuti Sidebar Color. Header mobile memuat logo dan pemilih tim, tanpa trigger sidebar.

### Tinggi shell

Jangan menulis tinggi header langsung (`3rem`) pada konten setinggi layar atau elemen sticky/fixed. Pakai variabel di `globals.css`: `--app-shell-height` (header), `--app-shell-margin` (margin kartu Inset/Multi), `--mobile-nav-height` (nol di desktop), atau jumlah ketiganya, `--app-chrome-height`. Contoh: `h-[calc(100svh-var(--app-chrome-height)-2rem)]` dan `sticky bottom-(--mobile-nav-height)`.

### Floating window

Tombol window di header (hanya `md` ke atas) menyalakan mode window: klik menu di sidebar, menubar, atau Search membuka halaman di window di atas konten. Klik dengan ⌘/Ctrl/Shift tetap membuka tab atau jendela browser. Menu yang sama boleh dibuka lebih dari sekali; batasnya `MAX_WINDOWS` (6). Window bisa digeser, diubah ukurannya, ditempel ke kiri/kanan/penuh, diminimalkan ke taskbar, dan digerakkan dengan keyboard. Susunannya disimpan di localStorage (`workspace-windows-v1`).

- Kode ada di [components/window](../../../apps/frontend/src/components/window/). Isi window adalah iframe same-origin; `embedScript` menandai `<html data-embed="window">` sebelum paint, dan `WindowHidden` melepas shell di dalamnya.
- `WindowBridge` menyalin Preferences induk ke dalam window, serta meneruskan ⌘/Ctrl + K dan ⌘/Ctrl + B ke induk.
- Link menu baru di shell harus memakai [NavigationLink](../../../apps/frontend/src/components/layout/navigation-link.tsx), bukan `next/link`.
- Menutup window meminta konfirmasi bila halaman di dalamnya memakai [useUnsavedChanges](../../../apps/frontend/src/hooks/use-unsaved-changes.ts). Pasang hook itu di setiap halaman yang punya isian belum disimpan; hook yang sama menahan reload browser dan perpindahan halaman.

### Isian yang belum disimpan

`UnsavedChangesProvider` di layout backoffice menampilkan "Buang perubahan?" sebelum klik link atau pilihan ⌘K meninggalkan halaman yang memakai `useUnsavedChanges`. Tab baru, unduhan, menu yang membuka floating window, dan perubahan query di halaman yang sama tidak ditahan. Tombol Back/Forward browser juga tidak tertahan (batasan App Router).

- Pindah halaman lewat kode yang bisa membuang isian memakai `useGuardedNavigate()`, bukan `router.push`. Setelah simpan berhasil, tetap pakai `router.push`.
- Dialog form memakai `useConfirmClose` dari [discard-changes-dialog.tsx](../../../apps/frontend/src/components/discard-changes-dialog.tsx) untuk Escape, klik di luar, ×, dan Batal. Jangan menyalin dialog konfirmasinya. Bila halaman di belakang dialog juga bisa punya isian, kirim `dirty` milik form sebagai argumen kedua.
- Panel detail di samping kanvas (`/structure`, `/process`) memeriksa `hasUnsavedChanges(window)` sebelum pilihan berganti, lalu memakai `DiscardChangesDialog`.
- `AppMultiSidebarPanel` memakai susunan elemen yang sama di semua gaya sidebar. Jangan dibuat bercabang: ganti gaya akan memuat ulang halaman dan isi window.
- Header CSP/`X-Frame-Options` yang melarang iframe same-origin akan mematikan fitur ini. `next.config.js` memakai `SAMEORIGIN`; jangan diganti `DENY`.

### Pintasan

⌘/Ctrl + K membuka Search; ⌘/Ctrl + B membuka/menutup sidebar, kecuali saat fokus berada di editor teks. Gaya Header dan Multi tidak memiliki sidebar yang dapat ditutup di desktop.

Mode tema bawaan adalah `light`. Model data mendukung `system` dan mengikuti perubahan tema sistem operasi, tetapi tombol ikon tema saat ini hanya menawarkan perpindahan terang/gelap.

## Penyimpanan dan konfigurasi

Sumber acuan adalah [preferences-config.ts](../../../apps/frontend/src/lib/preferences-config.ts):

- `PREFERENCE_OPTIONS`: pilihan yang valid untuk setiap pengaturan.
- `DEFAULT_THEME_MODE`: tema awal.
- `PREFERENCES_CONFIG.defaults`: nilai bawaan panel, tanpa `themeMode`.
- `PREFERENCES_CONFIG.showPreferences`: saat ini `true`. Jika `false`, item/panel Preferences disembunyikan; provider, tampilan bawaan, dan toggle tema tetap bekerja.
- `PREFERENCES_CONFIG.persistToCookie`: saat ini `false`. Mengatur penyimpanan pilihan nonwarna selain tema seperti tabel berikut.

| Pengaturan                                                 | Penyimpanan                                                                                                                     | Perilaku saat reload                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Mode terang/gelap                                          | Selalu mencoba menyimpan cookie `app_theme`, terlepas dari `persistToCookie`.                                                   | Memakai cookie yang valid atau tema bawaan.                                                      |
| Theme, blur, glass opacity, font, layout, gaya sidebar, radius, scale | Hanya disimpan/dibaca jika `persistToCookie: true`, melalui `app_theme_style`, `app_glass_blur`, `app_glass_opacity`, `app_heading_font`, `app_font`, `app_layout`, `app_sidebar`, `app_radius`, `app_scale`. | Saat flag `false`, kembali ke nilai bawaan. Saat `true`, memakai cookie valid atau nilai bawaan. |
| Primary Color, Sidebar Color, Header Color, App Body Color | Tidak pernah disimpan/dibaca dari cookie, termasuk saat flag `true`.                                                            | Selalu kembali ke nilai bawaan.                                                                  |

Perubahan tetap tersedia selama provider root masih terpasang, termasuk navigasi client biasa. Penyimpanan memakai browser pengguna, tanpa API, database, atau sinkronisasi akun. Cookie berlaku satu tahun, dengan `Path=/`, `SameSite=Lax`, dan `Secure` pada HTTPS. Jika penyimpanan browser diblokir, pilihan saat ini tetap diterapkan, tetapi tidak dapat diandalkan setelah reload.

Nilai yang tidak valid atau cookie rusak kembali ke nilai bawaan per pengaturan. Boot script memigrasikan nilai `localStorage.theme` lama (`light`/`dark`) ke cookie jika belum ada `app_theme`; jangan menambahkan penyimpanan baru di localStorage.

## Aturan integrasi untuk agent

### Halaman dan komponen

1. Gunakan [AppBody](../../../apps/frontend/src/components/app-body.tsx) sebagai pembungkus konten halaman dashboard agar Page Layout dan App Body Color bekerja. Jangan menumpuk beberapa `AppBody` untuk halaman yang sama.
2. Gunakan token dari [globals.css](../../../apps/frontend/src/app/globals.css): `bg-background text-foreground`, `bg-card text-card-foreground`, `bg-primary text-primary-foreground`, `border-border`, dan `ring-ring`. Untuk teks/link berwarna utama di atas permukaan biasa, gunakan `text-primary-text` agar mengikuti palet teks yang disesuaikan untuk mode terang/gelap.
3. Gunakan font global, kelas radius berbasis token seperti `rounded-lg`, serta ukuran berbasis `rem`/utility Tailwind agar Font, Border Radius, dan Scale bekerja. Hindari mengunci font, warna tema, atau radius secara lokal. Warna semantik khusus fitur tetap boleh digunakan sesuai kebutuhan.
4. Jangan memberi `opacity-60` pada pembungkus konten untuk meniru App Body Color karena teks dan anak komponen akan ikut transparan.
5. Pertahankan perilaku responsif dan kontras pada kedua mode tema, termasuk skala Large dan layout Centered.

Contoh pembungkus halaman:

```tsx
import { AppBody } from "@/components/app-body";

export function ExamplePage() {
  return (
    <AppBody>
      <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
        Konten halaman
      </section>
    </AppBody>
  );
}
```

### Membaca atau mengubah nilai

Gunakan [usePreferences](../../../apps/frontend/src/providers/preferences-provider.tsx) di Client Component hanya ketika logika React membutuhkan nilai pengaturan. Styling biasa cukup mengikuti token CSS. Provider root sudah dipasang oleh [layout.tsx](../../../apps/frontend/src/app/layout.tsx); jangan membuat provider atau state Preferences kedua di fitur.

API hook menyediakan:

```tsx
const { values, setPreference, resetPreferences } = usePreferences();

// Jalankan perubahan dari event handler, bukan saat render.
setPreference("contentLayout", "centered");
setPreference("themeMode", "dark");
resetPreferences(); // Mengembalikan default panel; tema tetap.
```

Gunakan `values` untuk membaca pilihan aktif dan `setPreference` untuk mengubahnya. Untuk nilai dari sumber eksternal, validasi dengan `parsePreference`. Jangan menulis atribut HTML, CSS variable, cookie, atau tema langsung dari komponen fitur karena provider menyelaraskan semua bagian tersebut.

Saat menambah pilihan baru, perbarui opsi/tipe/default dan validasi di konfigurasi, kontrol panel, pemetaan provider atau CSS bila diperlukan, serta inisialisasi server/boot script. Tetapkan aturan penyimpanan secara eksplisit dan perbarui pengujian serta panduan ini. Jangan mengubah kebijakan reset atau persistensi tanpa kebutuhan yang diminta pengguna.

## Peta implementasi

| File                                                                                                                                                                                                                                                                                                                | Tanggung jawab                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [preferences-config.ts](../../../apps/frontend/src/lib/preferences-config.ts)                                                                                                                                                                                                                                       | Opsi, default, palet, validasi, pembacaan/pembuatan cookie, dan boot script.                                                        |
| [preferences-provider.tsx](../../../apps/frontend/src/providers/preferences-provider.tsx)                                                                                                                                                                                                                           | State React, hook, perubahan atribut HTML/CSS variable, sinkronisasi tema, cookie, dan reset.                                       |
| [preferences.tsx](../../../apps/frontend/src/components/layout/preferences.tsx)                                                                                                                                                                                                                                     | Kontrol Preferences bersama dan tombol popover untuk header semua gaya sidebar serta dashboard Finance.                             |
| [nav-user.tsx](../../../apps/frontend/src/components/layout/nav-user.tsx)                                                                                                                                                                                                                                           | Menu akun (profil, kata sandi, log out).                                                                                            |
| [app-sidebar-header.tsx](../../../apps/frontend/src/components/layout/app-sidebar-header.tsx)                                                                                                                                                                                                                       | Header untuk gaya sidebar serta breadcrumb dan kontrol bersama tombol Preferences dan tombol ikon tema.                        |
| [app-header.tsx](../../../apps/frontend/src/components/layout/app-header.tsx) dan [app-header-menubar.tsx](../../../apps/frontend/src/components/layout/app-header-menubar.tsx)                                                                                                                                     | Header untuk gaya Header dan menubar navigasi desktop.                                                                              |
| [layout.tsx](../../../apps/frontend/src/app/layout.tsx)                                                                                                                                                                                                                                                             | Membaca cookie di server, memuat font, menyiapkan atribut/style awal, menjalankan boot script sebelum paint, dan memasang provider. |
| [app-sidebar.tsx](../../../apps/frontend/src/components/layout/app-sidebar.tsx)                                                                                                                                                                                                                                     | Memakai nilai `sidebarStyle` untuk varian sidebar.                                                                                  |
| [app-multi-sidebar.tsx](../../../apps/frontend/src/components/layout/app-multi-sidebar.tsx), [app-multi-sidebar-header.tsx](../../../apps/frontend/src/components/layout/app-multi-sidebar-header.tsx), dan [app-multi-sidebar-panel.tsx](../../../apps/frontend/src/components/layout/app-multi-sidebar-panel.tsx) | Gaya Multi: rail group dan drawer mobile, header di atas panel dan konten, serta panel menu per group yang memakai Header Color.    |
| [app-body.tsx](../../../apps/frontend/src/components/app-body.tsx) dan [globals.css](../../../apps/frontend/src/app/globals.css)                                                                                                                                                                                    | Pembungkus konten dan penerapan token font, layout, warna, radius, serta skala.                                                     |

## Verifikasi saat mengubah implementasi

- Cek perubahan langsung, navigasi antarhalaman, dan reload sesuai aturan penyimpanan.
- Cek tema terang/gelap, font, keempat warna, Centered/Full Width, varian sidebar, radius None/Large, dan skala Small/Large pada desktop dan mobile. Saat Inset, cek latar belakang sidebar mengikuti Sidebar Color. Saat Floating, cek latar belakang sidebar/header mengikuti App Body Color dan sudut header mengikuti radius sidebar. Saat Multi, cek latar panel mengikuti Header Color, rail mengikuti Sidebar Color, klik ikon rail mengganti panel dan menavigasi, serta bar navigasi bawah hanya tampil di mobile.
- Pastikan Restore Defaults mengembalikan default panel tanpa mengubah tema.
- Jika mengubah persistensi, cek kedua nilai `persistToCookie`, cookie tidak valid, serta penyimpanan browser yang diblokir. Keempat warna tetap tidak dipersistensikan.
- Saat perilaku terkait berubah, ulangi pemeriksaan Preferences dan kontras secara manual.

Jalankan pemeriksaan relevan dari root repositori dengan Node.js 24 atau lebih baru:

```sh
pnpm --filter frontend check-types
```

Untuk perubahan dokumentasi saja, cukup periksa format Markdown, tautan relatif, dan kesesuaian isi dengan kode yang dirujuk. Laporkan pemeriksaan yang benar-benar dijalankan.
