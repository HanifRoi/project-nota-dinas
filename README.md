# Portal Surat Dinas — Rutan Kelas IIB Kebumen

Aplikasi web untuk membuat, menyimpan, mencetak, dan mengarsipkan **Nota Dinas** di Rutan
Kelas IIB Kebumen. Aplikasi berupa Single Page Application (SPA) berbasis React 19, Vite 8,
Tailwind CSS v4, dan JavaScript murni (tanpa TypeScript), dengan Supabase sebagai backend
autentikasi dan penyimpanan data.

Dokumen ini adalah dokumentasi teknis untuk pengembangan dan pemeliharaan aplikasi: arsitektur,
alur data, skema database, kontrak template Word, cara verifikasi, dan panduan menambah fitur.

## Daftar isi

- [Fitur saat ini](#fitur-saat-ini)
- [Arsitektur](#arsitektur)
- [Teknologi dan prasyarat](#teknologi-dan-prasyarat)
- [Menjalankan aplikasi](#menjalankan-aplikasi)
- [Struktur proyek](#struktur-proyek)
- [Routing, halaman, dan alur kerja](#routing-halaman-dan-alur-kerja)
- [Model data](#model-data)
- [Validasi dan kelengkapan draft](#validasi-dan-kelengkapan-draft)
- [Pratinjau A4, cetak PDF, dan dokumen Word](#pratinjau-a4-cetak-pdf-dan-dokumen-word)
- [Panduan pengembangan](#panduan-pengembangan)
- [Verifikasi dan pengujian manual](#verifikasi-dan-pengujian-manual)
- [Deployment](#deployment)
- [Batasan dan backlog teknis](#batasan-dan-backlog-teknis)

## Fitur saat ini

### Autentikasi

- Login email/password melalui Supabase Auth (`signInWithPassword`).
- Belum ada halaman registrasi; pengguna dibuat dari dashboard Supabase.
- Semua route selain `/login` hanya dapat diakses setelah login. Jika environment Supabase belum
  dikonfigurasi, aplikasi menampilkan halaman instruksi konfigurasi.

### Dashboard (`/`)

- Tiga kartu ringkasan: jumlah surat berstatus `Tercetak`, jumlah `Draft`, dan nomor surat
  terakhir.
- Tabel **Dokumen Terkini** menampilkan maksimal lima dokumen terbaru tanpa pagination.
- Modal detail menampilkan metadata, status arsip, relasi koreksi, dan catatan pembatalan lama.

### Buat Nota Dinas (`/buat-surat`)

- Form identitas surat, daftar Yth, isi surat, susunan acara (Lampiran I), susunan petugas
  (Lampiran II), dan blok tanda tangan.
- Susunan acara bawaan 17 item, susunan petugas bawaan 13 baris jabatan, serta jabatan/nama
  penanda tangan bawaan (`Kepala Rutan,` / `HERI MUJIONO`). Semua item dapat diedit, ditambah,
  dihapus, dan diurutkan.
- Centang **Tampilkan e-sign dan logo KEMENIMIPAS** hanya mengatur tampilnya token
  `${ttd_pengirim}` di kiri dan logo KEMENIMIPAS. Jika dimatikan, jabatan dan nama penanda tangan
  tetap tampil; halaman 1 menampilkan nama, Lampiran II menampilkan jabatan dan nama.
- Pratinjau A4 tiga halaman yang mengikuti layout template Word.
- Aksi **Simpan Draft**, **Unduh Word (.docx)**, dan **Cetak / Simpan PDF**.
- Membuka draft atau surat lewat `/buat-surat?doc=<id>`.

### Draft (`/draft`)

- Menampilkan dokumen berstatus `Draft` dengan pencarian, pengurutan, dan pagination (5 baris
  per halaman).
- Aksi lihat detail, lanjutkan ke form, dan hapus draft (dengan konfirmasi browser).

### Riwayat (`/history`)

- Menampilkan arsip berstatus `Tercetak` dengan pencarian, pengurutan, dan pagination.
- Aksi detail, unduh Word, cetak/simpan PDF (pratinjau modal lalu `window.print()`), dan buat
  koreksi tertaut.
- Surat asli tidak pernah diubah. Koreksi dibuat sebagai draft baru yang tertaut ke surat asal.
- Tidak ada aksi hapus di halaman Riwayat.

### Lain-lain

- Dark mode melalui toggle di top navigation; preferensi disimpan di `localStorage`
  (`sinadi-theme`).
- Semua pemrosesan dokumen (merge DOCX, unduh file, cetak) berjalan di browser.

## Arsitektur

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Browser (React SPA — Vite)                                          │
│                                                                     │
│  AuthContext ───────────────► Supabase Auth (email/password)        │
│  useDocuments ──────────────► Supabase Postgres (RLS)               │
│    ├─ documents                                                     │
│    └─ document_cancellations                                        │
│                                                                     │
│  useNotaDinasForm                                                   │
│    ├─ normalizeFormData / defaults.js                               │
│    ├─ validateNotaDinas.js                                          │
│    └─ merge.js                                                      │
│         ├─ fetch public/templates/*.docx                            │
│         ├─ docx-templates (placeholder +++...+++)                   │
│         └─ JSZip (replace placeholder header manual)                │
│                                                                     │
│  DocumentPreview + document.css                                     │
│    └─ HTML 3 halaman A4 → @media print / window.print()             │
└─────────────────────────────────────────────────────────────────────┘
```

Prinsip utama:

- **Tidak ada backend aplikasi sendiri.** Semua akses database dilakukan dari browser memakai
  Supabase publishable key; keamanan bergantung pada Row Level Security (RLS) dan trigger
  database di folder `supabase/migrations/`.
- **State lokal per halaman.** Tidak ada state manager global. `useDocuments` mengambil ulang
  data saat ada event window `nota-dinas:documents-changed` yang dipancarkan oleh fungsi tulis
  di `src/lib/documents.js`.
- **Satu sumber logika dokumen.** `merge.js` dipakai bersama oleh pratinjau
  (`DocumentPreview.jsx`) dan generator Word untuk membersihkan/menurunkan data.
- **Pratinjau dan Word dipelihara berdampingan.** `DocumentPreview.jsx` + `document.css`
  mencerminkan layout `public/templates/*.docx`. Perubahan layout harus diuji di keduanya.

## Teknologi dan prasyarat

| Bagian | Teknologi |
| --- | --- |
| UI | React 19, React Router 7, Tailwind CSS v4, `lucide-react` |
| Build | Vite 8 (`@vitejs/plugin-react`, `@tailwindcss/vite`) |
| Font | `@fontsource/poppins` untuk UI; dokumen memakai Arial |
| Backend | Supabase Auth + Postgres (RLS, trigger, index) |
| Dokumen | `docx-templates` (browser bundle) + `jszip` |
| Lint | ESLint 10 + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` |

Prasyarat lokal:

- Node.js `20.19+` atau `22.12+` (disarankan Node.js 22 LTS).
- Proyek Supabase dengan Auth email/password dan migrasi SQL yang sudah dijalankan.
- Untuk verifikasi hasil cetak: Chrome/Chromium. Untuk verifikasi layout Word: Microsoft Word
  (opsional tetapi disarankan).

## Menjalankan aplikasi

1. Salin environment example lalu isi nilainya:

   ```bash
   cp .env.example .env
   ```

   | Variabel | Wajib | Keterangan |
   | --- | --- | --- |
   | `VITE_SUPABASE_URL` | Ya | URL project Supabase, mis. `https://xxx.supabase.co` |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Ya | Publishable key Supabase |

   Gunakan hanya publishable key. Jangan pernah menaruh `service_role`/secret key di aplikasi
   browser.

2. Jalankan migrasi SQL di Supabase **SQL Editor** satu per satu sesuai urutan:

   1. `supabase/migrations/202612230000_documents_base.sql`
   2. `supabase/migrations/202612230001_auditable_document_history.sql`
   3. `supabase/migrations/202612230002_unique_issued_document_numbers.sql`
   4. `supabase/migrations/202612230003_allow_same_number_for_corrections.sql`
   5. `supabase/migrations/202612230004_allow_editing_correction_number.sql`

   Pastikan setiap file selesai tanpa error sebelum menjalankan file berikutnya. Migrasi
   `202612240001_allow_deleting_unlinked_issued_documents.sql` sudah dihapus dari repo bersama
   fitur hapus Riwayat; jangan dijalankan dari catatan lama.

3. Buat minimal satu pengguna melalui Supabase Auth (email/password), lalu jalankan aplikasi.

```bash
npm ci
npm run dev      # development server Vite
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
npm run lint     # cek ESLint
```

Catatan `vite.config.js`: alias `docx-templates` diarahkan ke
`node_modules/docx-templates/lib/browser.js` karena entry default paket tersebut adalah build
Node. Jangan hapus alias ini saat mengubah konfigurasi Vite.

## Struktur proyek

```text
nota-dinas/
├─ public/
│  ├─ assets/
│  │  ├─ kemenimipas.jpeg          # logo e-sign di pratinjau dan template DOCX
│  │  ├─ kemenimipas-emblem.png    # emblem sidebar, login, favicon
│  │  ├─ sinadi-seal.png           # segel halaman login
│  │  └─ icons/*.svg               # ikon dekoratif tombol aksi
│  └─ templates/
│     ├─ nodin_ttd.docx            # template dengan token e-sign + logo
│     └─ nodin_tanpa_ttd.docx      # template tanpa token e-sign + logo
├─ src/
│  ├─ main.jsx                     # entry React, import font Poppins + CSS
│  ├─ App.jsx                      # routing + guard autentikasi
│  ├─ index.css                    # Tailwind v4, tema gelap, style app shell
│  ├─ styles/
│  │  └─ document.css              # layout 3 halaman A4, style pratinjau, @media print
│  ├─ layouts/AppLayout.jsx        # layout utama + state dark mode
│  ├─ contexts/
│  │  ├─ AuthContext.jsx           # provider sesi Supabase
│  │  └─ auth-context.js           # context object
│  ├─ hooks/
│  │  ├─ useAuth.js                # konsumsi AuthContext
│  │  ├─ useDocuments.js           # daftar dokumen + re-fetch via event
│  │  └─ useNotaDinasForm.js       # state form, normalisasi, simpan/unduh/cetak
│  ├─ lib/
│  │  ├─ defaults.js               # EMPTY_DATA, label petugas/acara, default TTD
│  │  ├─ documents.js              # CRUD Supabase, status arsip, format/parse tanggal
│  │  ├─ drafts.js                 # label + kelengkapan draft
│  │  ├─ errors.js                 # ekstraksi pesan error
│  │  ├─ merge.js                  # toMergeData, generateDocx, filename, download
│  │  ├─ supabase.js               # inisialisasi client + cek konfigurasi
│  │  └─ validateNotaDinas.js      # daftar field wajib + SIFAT_OPTIONS
│  ├─ pages/
│  │  ├─ DashboardPage.jsx
│  │  ├─ CreateNotaDinasPage.jsx
│  │  ├─ DraftPage.jsx
│  │  ├─ HistoryPage.jsx
│  │  └─ LoginPage.jsx
│  └─ components/
│     ├─ common/                   # ActionFeedbackModal, ComingSoon, ReferenceIcon
│     ├─ create/                   # FormCard, DynamicListEditor, PetugasEditor,
│     │                            # SignatureSection, fieldStyles, fields/*
│     ├─ dashboard/                # StatCard, StatusBadge, Pagination, tabel, detail
│     ├─ draft/DraftDocumentsTable.jsx
│     ├─ history/                  # HistoryDocumentsTable, ArchiveReasonModal
│     ├─ layout/TopNavigation.jsx
│     └─ preview/DocumentPreview.jsx
├─ supabase/migrations/*.sql       # skema + RLS + trigger + index
├─ .env.example                    # contoh variabel environment
├─ eslint.config.js
├─ vite.config.js
├─ vercel.json                     # rewrite SPA
├─ package.json
└─ README.md
```

Catatan: `handoff.md`, `agent.md`, dan `desain.md` bersifat catatan lokal dan di-ignore oleh
Git. Jangan commit file tersebut.

## Routing, halaman, dan alur kerja

### Route

| Route | Komponen | Akses | Keterangan |
| --- | --- | --- | --- |
| `/login` | `LoginPage` | Publik (jika belum login) | Login email/password |
| `/` | `DashboardPage` | Terautentikasi | Ringkasan dan 5 dokumen terbaru |
| `/buat-surat` | `CreateNotaDinasPage` | Terautentikasi | Form nota dinas baru |
| `/buat-surat?doc=<id>` | `CreateNotaDinasPage` | Terautentikasi | Membuka draft/koreksi tersimpan |
| `/draft` | `DraftPage` | Terautentikasi | Daftar draft |
| `/history` | `HistoryPage` | Terautentikasi | Arsip surat tercetak |
| `*` | Redirect | — | Ke `/` jika login, ke `/login` jika belum |

`AuthProvider` memeriksa sesi lewat `supabase.auth.getSession()` dan mendengarkan
`onAuthStateChange`. Sesi dikelola otomatis oleh Supabase client. `AppLayout` menyimpan
preferensi tema di `localStorage`.

### Alur aksi dokumen

| Aksi | Status yang disimpan | Validasi | Catatan |
| --- | --- | --- | --- |
| **Simpan Draft** | `Draft` | Tidak memeriksa `getMissingNotaDinasFields` | Update berdasarkan `currentDocId`; draft baru dibuat dengan UUID dari `crypto.randomUUID()` |
| **Unduh Word** | `Tercetak` | Tidak memblokir; setelah diunduh tampil peringatan + daftar isian kurang | Untuk dokumen baru, selalu insert draft lalu update status ke `Tercetak` |
| **Cetak / Simpan PDF** | `Tercetak` | Jika belum lengkap, tampil konfirmasi **Tetap Cetak**; jika lengkap, konfirmasi **Lanjut Cetak** | Setelah tersimpan, `window.print()` dipanggil |

Detail penting di `useNotaDinasForm`:

- `persistDocument(status)` selalu membuat dokumen baru sebagai `Draft` terlebih dahulu, lalu
  melakukan update status ke `Tercetak` bila perlu. Ini mengikuti trigger database yang menolak
  insert langsung berstatus `Tercetak`.
- Metadata yang disimpan: `nomor` (fallback `'Tanpa Nomor'` untuk draft), `jenis: 'Nota Dinas'`,
  `tujuan` (daftar `yth` dibersihkan dan digabung `', '`, fallback `'—'`), `tanggal` (hasil
  `parseTanggal`), `status`, dan seluruh objek `data` (JSONB).
- Jika dokumen sudah berstatus `Tercetak`, `handleSaveDraft` menolak dan mengarahkan ke Riwayat;
  `handleDownload`/`handlePrint` hanya mengunduh/mencetak ulang tanpa mengubah arsip.
- Form yang dibuka dari surat `Tercetak` (`/buat-surat?doc=<id>`) menampilkan halaman blokir
  “Surat terbit tidak dapat diedit”. Jika surat baru saja diterbitkan dari form yang sama,
  fieldset dinonaktifkan dan tombol Word/PDF tetap bisa dipakai untuk cetak ulang.
- Draft koreksi mewarisi `correctionOfId` dan `correctionReason`; saat diterbitkan, relasi
  koreksi tetap tersimpan dan surat asli tidak berubah.
- `Reset Form` hanya mengosongkan state form ke `EMPTY_DATA` tanpa menyimpan; draft tersimpan
  baru berubah setelah pengguna memilih **Simpan Draft**.

### State dan sinkronisasi dokumen

- `useDocuments` memuat `listDocuments()` dan `listDocumentCancellations()` secara paralel
  untuk user aktif, lalu mendengarkan event `nota-dinas:documents-changed`.
- Setiap fungsi tulis di `src/lib/documents.js` (`createDocument`, `updateDocument`,
  `deleteDocument`, `cancelDocument`) memanggil `notifyChange()` sehingga semua komponen yang
  memakai hook tersebut memuat ulang data.
- `useNotaDinasForm` menerima `docId` dan objek `document` dari `CreateNotaDinasPage`, lalu
  mengambil initial state sekali melalui `loadInitialState`. `normalizeFormData` dipakai untuk
  data lama/parsial sebelum masuk ke form.

### Koreksi tertaut

1. Di Riwayat, tombol **Koreksi** hanya aktif untuk dokumen `archiveStatus === 'Tercetak'`, yang
   belum punya koreksi berjalan, dan memiliki `data`.
2. `ArchiveReasonModal` meminta alasan minimal 10 karakter.
3. `HistoryPage` menyalin `normalizeFormData(document.data)` menjadi dokumen `Draft` baru dengan
   `correctionOfId` = ID surat asal dan `correctionReason` = alasan.
4. Pengguna diarahkan ke `/buat-surat?doc=<id>` untuk menyunting draft koreksi. Nomor boleh tetap
   memakai nomor asal atau diubah jika nomornya yang salah.
5. Saat draft koreksi diterbitkan (`Tercetak`), `withArchiveStatus` menandai surat asli sebagai
   `Dikoreksi`.

## Model data

### Tabel `public.documents`

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `uuid` PK | Dibuat client atau default `gen_random_uuid()` |
| `user_id` | `uuid` FK `auth.users` | Default `auth.uid()`; `on delete restrict` |
| `nomor` | `text` | Nomor surat; kosong diperbolehkan, unique index mengabaikan string kosong |
| `jenis` | `text` | Default `'Nota Dinas'`; saat ini selalu diisi `'Nota Dinas'` |
| `tujuan` | `text` | Ringkasan daftar Yth untuk tabel |
| `tanggal` | `text` nullable | Tanggal surat; disimpan ISO jika bisa diparse, selain itu teks asli |
| `status` | `text` | `Draft`, `Tercetak`, atau `Error` (nilai `Error` belum dipakai alur aplikasi) |
| `data` | `jsonb` | Seluruh isian form (lihat skema di bawah) |
| `correction_of_id` | `uuid` FK `documents.id` | Menunjuk surat asal untuk draft/surat koreksi; `on delete restrict` |
| `correction_reason` | `text` | Alasan koreksi; hanya boleh ada jika `correction_of_id` terisi |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Diperbarui otomatis oleh trigger `documents_set_updated_at` |

#### Status tampilan arsip (`archiveStatus`)

`withArchiveStatus(documents, cancellations)` di `src/lib/documents.js` menurunkan status UI
tanpa mengubah kolom `status`:

| Kondisi | `archiveStatus` |
| --- | --- |
| `status` bukan `Tercetak` | Nilai `status` apa adanya (`Draft`/`Error`) |
| `Tercetak` dan ada catatan di `document_cancellations` | `Dibatalkan` |
| `Tercetak` dan ada surat koreksi berstatus `Tercetak` | `Dikoreksi` |
| `Tercetak` dan ada draft koreksi | `Koreksi diproses` |
| `Tercetak` lainnya | `Tercetak` |

`StatusBadge` juga mendukung status tampilan `Dikoreksi`, `Dibatalkan`, dan `Koreksi diproses`.

#### Aturan integritas database

- **Imutabilitas arsip** (`guard_document_archive`):
  - Insert baru wajib berstatus `Draft`.
  - Update hanya diizinkan selama status lama masih `Draft`.
  - Delete hanya diizinkan untuk `Draft`; dokumen `Tercetak` tidak dapat dihapus.
  - Dokumen koreksi harus menunjuk surat asal milik user yang sama, berstatus `Tercetak`, belum
    dibatalkan, dan memiliki `correction_reason` minimal 10 karakter.
  - `correction_reason` tanpa `correction_of_id` ditolak.
- **Satu koreksi hidup per surat** (`documents_single_live_correction_idx`): unique index parsial
  pada `correction_of_id` untuk dokumen koreksi berstatus `Draft`/`Tercetak`.
- **Nomor surat independen unik** (`documents_user_issued_number_unique_idx`): unique index
  parsial per user pada `lower(btrim(nomor))` untuk `status = 'Tercetak'`,
  `correction_of_id IS NULL`, dan nomor tidak kosong. Error unique `23505` diterjemahkan menjadi
  pesan yang ramah di `throwDocumentWriteError`.
- **Nomor koreksi** (`guard_correction_document_number`): saat koreksi diterbitkan, nomor boleh
  sama dengan nomor surat asal (case-insensitive, trim) atau nomor baru yang belum dipakai surat
  `Tercetak` lain milik user (di luar surat asal dan dirinya sendiri).
- **RLS (`documents`)**: user hanya dapat `SELECT`/`INSERT`/`UPDATE`/`DELETE` baris miliknya
  sendiri; policy delete dibatasi `status = 'Draft'` oleh trigger dan policy.
- **`updated_at`**: trigger `documents_set_updated_at` mengisi `now()` setiap update.

### Tabel `public.document_cancellations`

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `uuid` PK | Default `gen_random_uuid()` |
| `document_id` | `uuid` UNIQUE FK `documents.id` | `on delete restrict` |
| `user_id` | `uuid` FK `auth.users` | Default `auth.uid()` |
| `reason` | `text` | Minimal 10 karakter setelah trim |
| `created_at` | `timestamptz` | Default `now()` |

- Tabel bersifat append-only: trigger `guard_document_cancellation` menolak update/delete dan
  memvalidasi surat aktif yang belum punya koreksi hidup.
- UI pencatatan pembatalan baru sedang dinonaktifkan; data lama tetap dibaca dan ditampilkan di
  detail dokumen. Helper `cancelDocument` masih ada di `src/lib/documents.js` tetapi tidak
  dipanggil oleh UI saat ini.
- Catatan pembatalan hanya tersimpan di SiNadi dan tidak mengubah status di SIKD/SRIKANDI.

### Struktur `documents.data` (JSONB)

Seluruh isian form disimpan apa adanya di `data`. Nilai awal/default berasal dari
`EMPTY_DATA` di `src/lib/defaults.js`.

| Field | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `nomor` | string | `''` | Nomor Nota Dinas; juga header Lampiran I/II |
| `yth` | string[] | `['']` | Daftar tujuan; item kosong diabaikan saat merge dan ditampilkan bernomor di halaman 1 |
| `dari` | string | `''` | Pengirim |
| `sifat` | string | `''` | Salah satu `SIFAT_OPTIONS`: `Sangat Segera`, `Segera`, `Penting`, `Biasa` |
| `hal` | string | `''` | Perihal; dipakai sebagai judul header Lampiran I/II (baris baru dijadikan spasi) |
| `lampiran` | string | `''` | Jumlah/keterangan lampiran |
| `tanggal` | string | `''` | Tanggal surat; juga header Lampiran I/II |
| `surat_dari` | string | `''` | Instansi/pejabat penerbit surat rujukan |
| `surat_nomor` | string | `''` | Nomor surat rujukan |
| `surat_tanggal` | string | `''` | Tanggal surat rujukan |
| `surat_hal` | string | `''` | Perihal surat rujukan |
| `peserta` | string | `''` | Mengisi kalimat “Bapak/Ibu {peserta} Rutan Kelas IIB Kebumen” |
| `kegiatan` | string | `''` | Nama kegiatan; ditampilkan juga sebagai uppercase |
| `acara_hari` | string | `''` | Hari pelaksanaan |
| `acara_tanggal` | string | `''` | Tanggal pelaksanaan |
| `acara_waktu` | string | `''` | Waktu pelaksanaan |
| `acara_tempat` | string | `''` | Tempat pelaksanaan |
| `pakaian` | string | `''` | Multi-baris; baris pertama untuk baris “Pakaian”, sisanya baris tambahan |
| `acara` | string[] | 17 item | Susunan acara Lampiran I; item bisa multi-baris |
| `petugas` | `{jabatan, nama}[]` | 13 item | Susunan petugas Lampiran II; `nama` boleh multi-baris |
| `ttdAktif` | boolean | `true` | `true` = pakai template dengan `${ttd_pengirim}` + logo; `false` = template tanpa keduanya |
| `ttd_jabatan` | string | `'Kepala Rutan,'` | Tampil di blok tanda tangan Lampiran II; wajib diisi |
| `ttd_nama` | string | `'HERI MUJIONO'` | Tampil di blok tanda tangan halaman 1 dan Lampiran II; wajib diisi |

#### Kompatibilitas data lama

`normalizeFormData(raw)` di `src/hooks/useNotaDinasForm.js`:

- Menggabungkan `EMPTY_DATA` dengan `raw` sehingga field yang belum ada mendapat default.
- Memaksa `sifat` ke `EMPTY_DATA.sifat` jika bukan salah satu `SIFAT_OPTIONS`.
- Mengubah `yth` non-array menjadi `['']`, dan `acara` non-array menjadi 17 item default.
  Item `acara` yang bukan string menjadi string kosong.
- `normalizePetugas` menerima bentuk lama berupa array string (dipetakan ke `PETUGAS_LABELS`
  berdasarkan indeks) atau array objek `{jabatan, nama}`; nilai non-array menjadi 13 petugas
  default.
- Draft lama dengan `ttdAktif: false` tetap dipertahankan dan sekarang menampilkan nama/jabatan
  tanpa token dan logo.
- Nilai `ttd_jabatan`/`ttd_nama` yang belum ada pada draft lama akan mendapat default dari
  `EMPTY_DATA`; nilai string kosong yang tersimpan tetap kosong dan ditandai validasi.

#### Tanggal dan nomor

- `parseTanggal` mengubah format Indonesia `d Bulan yyyy` (mis. `23 Desember 2026`) menjadi
  `YYYY-MM-DD` untuk kolom `documents.tanggal`; input ISO dipertahankan; format lain disimpan
  apa adanya.
- `formatTanggal` mengubah string ISO menjadi `d Bulan yyyy` untuk tampilan tabel/modal.
- Nomor kosong disimpan sebagai `'Tanpa Nomor'` untuk draft; surat tercetak kosong tetap
  diizinkan (validasi hanya memberi peringatan).

## Validasi dan kelengkapan draft

`getMissingNotaDinasFields(data)` di `src/lib/validateNotaDinas.js` mengembalikan daftar label
isian yang belum lengkap:

- Field teks wajib: `nomor`, `dari`, `lampiran`, `hal`, `tanggal`, `surat_dari`, `surat_nomor`,
  `surat_tanggal`, `surat_hal`, `peserta`, `kegiatan`, `acara_hari`, `acara_tanggal`,
  `acara_waktu`, `acara_tempat`, `pakaian`.
- `sifat` harus salah satu `SIFAT_OPTIONS`.
- Minimal satu `yth` tidak kosong.
- Minimal satu item `acara` yang berisi setelah dibersihkan.
- Minimal satu `petugas`; setiap petugas wajib punya `jabatan` dan `nama`.
- `ttd_jabatan` dan `ttd_nama` wajib diisi **selalu**, terlepas dari nilai `ttdAktif`.

Validasi ini tidak memblokir penyimpanan/unduhan:

- **Simpan Draft** tidak memanggil validasi.
- **Unduh Word** tetap menghasilkan file dan menyimpan arsip, lalu menampilkan modal peringatan
  berisi daftar isian kurang.
- **Cetak / Simpan PDF** menampilkan modal peringatan dengan opsi **Tetap Cetak** jika belum
  lengkap, atau modal konfirmasi jika lengkap.

Catatan: badge kelengkapan di halaman Draft memakai `isDraftComplete` (`src/lib/drafts.js`) yang
hanya memeriksa field teks wajib, minimal satu `yth`, dan minimal satu `acara`; fungsi ini belum
memeriksa `sifat`, `petugas`, dan tanda tangan. Jika aturan kelengkapan perlu disatukan, jadikan
`validateNotaDinas.js` sebagai sumber tunggal.

## Pratinjau A4, cetak PDF, dan dokumen Word

### Pratinjau dan cetak (`DocumentPreview.jsx` + `document.css`)

- `.doc-pages` berisi tiga `.page` berukuran A4 (`21cm × 29.7cm`, padding `1.27cm`, font Arial
  12pt, line-height `20.7pt`): halaman 1 Nota Dinas, halaman 2 Lampiran I, halaman 3
  Lampiran II.
- `DocumentPreview` mengukur lebar container dengan `ResizeObserver` dan menskalakan pratinjau
  (`transform: scale`) agar muat di kolom form; saat print skala dinonaktifkan.
- `@page { size: A4; margin: 0 }` dan aturan `@media print` menyembunyikan `.no-print`,
  `.app-sidebar`, `.history-screen`, lalu menampilkan `.history-print-only` dalam alur normal.
  Setiap `.page` memakai `break-after: page` (kecuali halaman terakhir).
- Blok tanda tangan:
  - Halaman 1: kiri `${ttd_pengirim}` (jika `ttdAktif`), kanan logo KEMENIMIPAS (jika
    `ttdAktif`) lalu `ttd_nama`.
  - Lampiran II: kiri `${ttd_pengirim}` (jika `ttdAktif`), kanan `ttd_jabatan`, logo (jika
    `ttdAktif`), lalu `ttd_nama`.
  - Saat `ttdAktif` false, slot logo diganti `.sig-logo-space` dengan rasio `284 / 98` agar
    tinggi blok tidak berubah dan posisi nama tidak bergeser.
- Logo memakai `margin-left: -2pt` agar sisi gelap emblem sejajar dengan teks nama, karena file
  `kemenimipas.jpeg` punya padding putih kecil di sisi kiri.

### Alur pembuatan Word (`src/lib/merge.js`)

```text
data form
  └─ toMergeData() → objek field + turunan (acara, petugas, pakaian_utama/lain, *_upper, dll.)
       └─ createReport({ template, data, cmdDelimiter: ['+++', '+++'], processLineBreaks: true })
            └─ JSZip buka hasil → ganti header_judul/nomor/tanggal di word/header*.xml
                 └─ JSZip generateAsync(Uint8Array, DEFLATE) → downloadBytes()
```

Detail:

- Template dipilih berdasarkan `data.ttdAktif`:
  - `true` → `public/templates/nodin_ttd.docx` (memuat literal `${ttd_pengirim}` dan gambar logo)
  - `false` → `public/templates/nodin_tanpa_ttd.docx` (tanpa token dan logo; teks
    `ttd_jabatan`/`ttd_nama` tetap ada)
- `head`/footer Lampiran I & II tidak diproses oleh `docx-templates`, sehingga tiga placeholder
  header diganti manual oleh `generateDocx` dengan `String.replaceAll` setelah merge:
  `+++header_judul+++`, `+++nomor+++`, `+++tanggal+++`. Nilai di-escape XML dengan `escapeXml`.
- `processLineBreaks: true` membuat baris baru pada item acara, nama petugas, dan pakaian
  menjadi line break di Word.
- Literal `${ttd_pengirim}` sengaja tidak memakai delimiter `+++` agar tidak diubah oleh
  `docx-templates` dan tetap tersedia untuk sistem e-sign.
- `suggestFilename` membersihkan karakter terlarang dan membatasi panjang nama file 90 karakter;
  fallback ke `nomor` lalu `'tanpa judul'`.
- `downloadBytes` membuat object URL lalu melepasnya setelah 5 detik.

### Data merge (`toMergeData`)

| Placeholder / field | Sumber | Catatan |
| --- | --- | --- |
| `nomor`, `hal`, `lampiran`, `sifat`, `tanggal`, `dari` | Field form | Di-trim |
| `header_judul` | `hal` | Baris baru diganti spasi; dipakai di header Lampiran I/II |
| `yth` | `cleanList(yth)` | Array string ter-trim, tanpa item kosong |
| `surat_dari`, `surat_nomor`, `surat_tanggal`, `surat_hal` | Field form | Di-trim |
| `peserta`, `kegiatan` | Field form | `kegiatan` di-trim |
| `kegiatan_upper` | `kegiatan.toUpperCase()` | Judul Lampiran I/II |
| `acara_hari`, `acara_tanggal`, `acara_waktu`, `acara_tempat` | Field form | Di-trim |
| `acara_hari_tanggal` | `acara_hari` + `acara_tanggal` | Digabung `', '` jika keduanya ada |
| `pakaian_utama` | Baris pertama `pakaian` | String |
| `pakaian_lain` | Baris kedua dst. `pakaian` | Array string |
| `acara` | `cleanAcara(acara)` | Multi-baris dipertahankan; baris kosong dibuang |
| `petugas` | `cleanPetugas(petugas)` | `{jabatan, nama}`; jabatan satu baris, nama multi-baris dipertahankan |
| `ttd_jabatan`, `ttd_nama` | Field form | Di-trim |

Template memakai sintaks `+++...+++` dari `docx-templates`, termasuk loop
`+++FOR ... IN ...+++` / `+++END-FOR ...+++` untuk `yth`, `acara`, `petugas`, dan
`pakaian_lain`, serta `+++$idx + 1+++` untuk nomor urut.

### Memelihara template Word

Template adalah file biner yang di-commit di `public/templates/`. Saat ini belum ada generator
template di dalam repo; perubahan layout dilakukan langsung pada file `.docx` (atau dengan
generator eksternal) lalu diverifikasi ulang.

Aturan yang harus dijaga saat mengubah template:

- Pertahankan kedua varian: `nodin_ttd.docx` dan `nodin_tanpa_ttd.docx`.
- `nodin_ttd.docx` wajib memuat dua literal `${ttd_pengirim}` (halaman 1 dan Lampiran II), logo
  di kedua blok, `+++ttd_nama+++` dua kali (halaman 1 + Lampiran II), dan `+++ttd_jabatan+++`
  sekali di Lampiran II.
- `nodin_tanpa_ttd.docx` tidak boleh memuat `${ttd_pengirim}` atau gambar logo, tetapi tetap
  memuat `+++ttd_nama+++` dan `+++ttd_jabatan+++` serta ruang kosong setinggi logo agar posisi
  nama sama dengan varian bertanda tangan.
- Header Lampiran I & II wajib memuat `+++header_judul+++`, `+++nomor+++`, `+++tanggal+++`.
- Jangan mengganti nama placeholder tanpa memperbarui `toMergeData()` dan logika header manual
  di `merge.js`.
- Jaga hasil tetap **3 halaman A4** (Nota Dinas, Lampiran I, Lampiran II). Jarak baris judul
  Lampiran II adalah 1.5 (`line-height: 20.7pt` di pratinjau).
- Setelah mengubah template, uji `generateDocx` dengan `ttdAktif: true` dan `false`, lalu
  pastikan tidak ada sisa `+++` di `word/document.xml` maupun `word/header*.xml`.

## Panduan pengembangan

### Konvensi kode

- JavaScript murni (`.js`/`.jsx`), tanpa TypeScript; gaya kode mengikuti file sekitarnya (tanpa
  titik koma, kutip tunggal, fungsi komponen dengan named export).
- Tailwind utility untuk UI aplikasi; CSS khusus di `src/styles/document.css` untuk layout
  dokumen/print dan di `src/index.css` untuk tema gelap/app shell.
- Akses data hanya lewat `src/lib/documents.js`; jangan memanggil Supabase langsung dari
  komponen/halaman.
- Setiap operasi tulis dokumen harus memancarkan perubahan melalui `notifyChange()` (sudah
  dilakukan oleh fungsi di `documents.js`) agar hook `useDocuments` menyegarkan data.
- Jangan mengubah/menghapus surat `Tercetak` dari sisi aplikasi; gunakan alur koreksi. Aturan
  database juga menolaknya.

### Menambah field form

Ikuti urutan berikut agar form, pratinjau, validasi, dan Word tetap sinkron:

1. Tambahkan default field di `src/lib/defaults.js` (`EMPTY_DATA`).
2. Jika field berupa array/objek, tambahkan normalisasi di `normalizeFormData`
   (`src/hooks/useNotaDinasForm.js`).
3. Tambahkan kontrol di `src/pages/CreateNotaDinasPage.jsx` (gunakan `form.patch` untuk teks,
   `form.setListItem`/`addListItem` untuk daftar, atau helper baru di hook).
4. Tampilkan field di `src/components/preview/DocumentPreview.jsx` dan sesuaikan
   `src/styles/document.css`.
5. Tambahkan field ke `toMergeData` di `src/lib/merge.js` dengan nama placeholder yang jelas.
6. Tambahkan placeholder `+++nama_field+++` ke kedua template Word. Jika field juga muncul di
   header, perluas logika replace manual di `generateDocx` (untuk `word/header*.xml`).
7. Bila wajib, tambahkan aturan di `src/lib/validateNotaDinas.js` dan/atau
   `src/lib/drafts.js`.
8. Verifikasi `npm run lint`, `npm run build`, generate DOCX (`ttdAktif` true/false), render
   Word 3 halaman, dan cetak Chrome 3 halaman.

### Menambah jenis surat baru

Saat ini aplikasi hanya mengelola Nota Dinas (`jenis` diisi konstan `'Nota Dinas'` di
`useNotaDinasForm.js`), dan isi surat (kop, paragraf pembuka/penutup, judul Lampiran) mengikuti
template Nota Dinas. Untuk menambah jenis surat:

- Tambahkan pilihan jenis dan routing/state form yang sesuai (bisa memakai `jenis` di tabel
  `documents` yang sudah berupa teks bebas, atau tabel/field baru lewat migrasi).
- Sediakan pasangan template DOCX baru di `public/templates/` dan perluas `generateDocx`/
  `toMergeData` agar memilih template berdasarkan jenis.
- Buat pratinjau HTML/CSS yang sesuai atau parameterisasi `DocumentPreview`; jangan memaksakan
  layout Nota Dinas untuk format surat yang berbeda.
- Perbarui validasi, label kolom/tabel, navigasi, serta alur koreksi/arsip.
- Tambahkan migrasi bila metadata baru perlu disimpan di luar JSONB `data`.

### Menambah halaman/route

1. Buat komponen halaman di `src/pages/`.
2. Daftarkan route di `src/App.jsx` (di dalam layout terautentikasi `AppLayout`).
3. Tambahkan item navigasi di `src/components/layout/TopNavigation.jsx` dan ikon SVG di
   `public/assets/icons/` jika diperlukan.
4. Gunakan `useDocuments` untuk data dokumen; jangan menduplikasi logika akses Supabase.

### Menambah atau mengubah skema database

- Tambahkan file migrasi baru di `supabase/migrations/` dengan timestamp berurutan, jangan
  mengedit migrasi lama yang sudah dijalankan di lingkungan nyata.
- Pertahankan RLS per user dan trigger integritas arsip (insert draft, update/hapus hanya draft,
  koreksi tertaut, nomor unik).
- Uji perubahan pada project Supabase baru dengan menjalankan seluruh migrasi berurutan.
- Ingat bahwa `documents.data` berupa JSONB sehingga penambahan field form biasanya tidak
  memerlukan migrasi; migrasi hanya diperlukan untuk kolom metadata/index/constraint baru.

### Aset dan environment

- File di `public/` diakses dengan `${import.meta.env.BASE_URL}assets/...` atau
  `${import.meta.env.BASE_URL}templates/...` agar tetap benar jika `base` Vite diubah.
- URL dan publishable key Supabase dibaca dari `import.meta.env` saat build; perubahan `.env`
  memerlukan restart server dev.
- Jangan menaruh kredensial rahasia di kode frontend.

## Verifikasi dan pengujian manual

Repo belum memiliki automated test. Minimal jalankan:

```bash
npm run lint
npm run build
```

Lalu uji manual alur yang disentuh:

1. Form baru memuat default 17 acara, 13 jabatan petugas, dan penanda tangan
   `Kepala Rutan,` / `HERI MUJIONO`.
2. Pratinjau menampilkan 3 halaman A4; cek centang **Tampilkan e-sign dan logo KEMENIMIPAS**
   on/off: token `${ttd_pengirim}` dan logo hilang saat off, nama dan jabatan tetap ada di posisi
   yang sama.
3. Cetak dari Chrome (`Cetak / Simpan PDF`) menghasilkan 3 halaman A4 yang sama dengan pratinjau.
4. Unduh Word dengan `ttdAktif` true/false; buka di Word dan pastikan 3 halaman A4. Periksa:
   - varian aktif: 2 token `${ttd_pengirim}`, 2 gambar logo, 1 `ttd_jabatan`, 2 `ttd_nama`;
   - varian nonaktif: 0 token, 0 gambar, tetapi `ttd_jabatan`/`ttd_nama` tetap ada;
   - tidak ada sisa `+++` di XML dokumen/header.
5. Simpan draft → muncul di `/draft`; lanjutkan/edit; hapus draft dengan konfirmasi.
6. Terbitkan surat (Word/PDF) → muncul di `/history` dengan status `Tercetak`; cetak ulang dan
   unduh ulang tidak mengubah arsip.
7. Buat koreksi dari Riwayat → draft koreksi tertaut terbuka; terbitkan → surat asal berstatus
   `Dikoreksi`.
8. Coba nomor surat duplikat pada surat independen → muncul pesan error yang ramah.
9. Cek dark mode dan lebar layar kecil (tabel memiliki scroll horizontal).

## Deployment

Aplikasi ini adalah SPA statis yang dapat di-deploy ke Vercel (konfigurasi `vercel.json` sudah
berisi rewrite semua path ke `/index.html` untuk mendukung `BrowserRouter`).

- Build command: `npm run build`; output directory: `dist/`.
- Set environment variable `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` di dashboard
  hosting untuk environment production/preview.
- Folder `public/` (aset dan template `.docx`) ikut disalin ke root output build; pastikan file
  template tersedia di URL `/templates/nodin_ttd.docx` dan `/templates/nodin_tanpa_ttd.docx`.
- Pastikan domain hosting diizinkan di konfigurasi Supabase Auth jika menggunakan redirect/auth
  terkait.
- Tidak ada server function/API route; seluruh logika berjalan di browser.

## Batasan dan backlog teknis

- **Hanya Nota Dinas** yang didukung; kop surat, kalimat pembuka/penutup, dan judul Lampiran
  masih tertulis tetap di template dan `DocumentPreview`.
- **Layout fixed 3 halaman** (`.page` berukuran tetap dan `overflow: hidden` di pratinjau).
  Konten yang sangat panjang (acara/petugas) belum memiliki pagination dinamis; uji ulang jika
  data dapat melebihi satu halaman.
- **Template Word biner** diedit manual dan belum ada generator di repo; jaga placeholder dan
  jumlah halaman saat mengubahnya.
- **Belum ada automated test**; andalkan lint/build dan checklist manual di atas.
- **Pembatalan surat** belum tersedia di UI; `cancelDocument` dan tabel
  `document_cancellations` dipertahankan untuk kompatibilitas data lama.
- **Teks pengantar halaman Riwayat** masih menyebut penghapusan permanen surat tanpa relasi,
  padahal aksi hapus tidak tersedia di UI Riwayat dan trigger database menolak hapus dokumen
  `Tercetak`. Perbarui copy tersebut atau tambahkan fitur secara sengaja bila diperlukan.
- **Aturan kelengkapan draft** (`drafts.js`) dan validasi cetak (`validateNotaDinas.js`) belum
  identik; pertimbangkan menyatukannya agar badge “Siap Cetak” konsisten dengan peringatan cetak.
- Status `Error` sudah ada di constraint/badge tetapi belum dipakai oleh alur aplikasi.
