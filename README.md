# Portal Surat Dinas — Rutan Kelas IIB Kebumen

Aplikasi web untuk membuat, menyimpan, dan memantau Nota Dinas di Rutan Kelas IIB Kebumen.
Dibangun dengan React 19, Vite, Tailwind CSS v4, dan font Poppins menggunakan JavaScript murni.

## Fitur

### Dashboard (`/`)
- Tiga kartu ringkasan: jumlah surat tercetak, surat di draft, dan nomor surat terakhir.
- Tabel **Dokumen Terkini** dengan sorting per kolom, pagination 5 baris, dan badge status
  (`Tercetak`, `Draft`, `Error`).
- Modal detail dokumen dengan tombol **Buka di Form**.
- Hapus dokumen dengan konfirmasi.

### Buat Nota Dinas (`/buat-surat`)
- Form lengkap: identitas surat, daftar Yth yang bisa ditambah/diurutkan/dihapus, isi surat,
  susunan acara (Lampiran I), susunan petugas (Lampiran II), dan blok tanda tangan.
- Pratinjau A4 tiga halaman yang diperbarui langsung mengikuti isian.
- **Simpan Draft**, **Unduh Word (.docx)**, dan **Cetak / Simpan PDF**.
- Auto-save isian terakhir di perangkat, serta tombol untuk mengembalikan form ke contoh awal.
- Membuka dokumen tersimpan lewat `/buat-surat?doc=<id>`.

### Dokumen Word & PDF
- Dua template Word: dengan blok tanda tangan (memuat token `${ttd_pengirim}` untuk e-sign,
  jabatan, logo, dan nama) dan tanpa blok tanda tangan.
- Placeholder diisi otomatis. Header Lampiran I & II mengikuti judul dari kolom **Hal** dan
  nomor dari kolom **Nomor**.
- Pratinjau memakai layout A4 yang sama dengan hasil cetak, dengan `@page` A4 tanpa margin.

## Status pengembangan

| Modul | Status | Keterangan |
| --- | --- | --- |
| App shell & navigasi | Selesai | Sidebar, layout, routing |
| Dashboard | Selesai | Statistik, tabel, modal detail, hapus |
| Buat Nota Dinas | Selesai | Form, pratinjau, simpan draft, unduh Word, cetak PDF |
| Penyimpanan lokal | Selesai | `localStorage`, sementara sebelum Supabase |
| Halaman Draft | Belum | Route `/draft` masih placeholder |
| Halaman History | Belum | Route `/history` masih placeholder |
| Supabase (auth, database, storage) | Belum | Rencana: tabel surat dengan kolom `data` jsonb dan RLS |
| Jenis surat lain | Belum | Undangan, Keterangan, Tugas |
| Dark mode | Belum | Tombol Light di sidebar baru berupa indikator |

## Teknologi

- React 19 + Vite 8 (JavaScript)
- React Router
- Tailwind CSS v4 + `@fontsource/poppins`
- `lucide-react`
- `docx-templates` + `jszip` untuk pembuatan file Word di browser

## Menjalankan aplikasi

```bash
npm install
npm run dev      # jalankan development server
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
npm run lint     # cek ESLint
```

## Halaman

| Route | Halaman | Keterangan |
| --- | --- | --- |
| `/` | Dashboard | Statistik, tabel dokumen terkini, modal detail, hapus |
| `/buat-surat` | Buat Nota Dinas | Form, pratinjau A4, aksi simpan/unduh/cetak |
| `/buat-surat?doc=<id>` | Buat Nota Dinas | Membuka data dokumen tersimpan ke dalam form |
| `/draft` | Draft | Placeholder, menyusul |
| `/history` | History | Placeholder, menyusul |

## Penyimpanan data

Data masih disimpan di sisi browser:

- `nota-dinas:documents:v1` — daftar dokumen untuk dashboard dan halaman lainnya. Jika belum
  ada, aplikasi mengisi 7 dokumen contoh.
  ```js
  {
    id, nomor, jenis, tujuan, tanggal, status, data, createdAt, updatedAt
  }
  ```
  - `status`: `Tercetak` | `Draft` | `Error`
  - `tanggal`: ISO `YYYY-MM-DD`
  - `data`: salinan isian form untuk membuka kembali dokumen
- `nodin-draft-v1` — isian terakhir form Buat Nota Dinas.

Alur simpan dari halaman Buat Nota Dinas:

- **Simpan Draft** → menyimpan dokumen berstatus `Draft`.
- **Unduh Word** → membuat file `.docx` lalu menandai dokumen sebagai `Tercetak`.
- **Cetak / Simpan PDF** → menandai dokumen sebagai `Tercetak`, lalu membuka dialog cetak browser.
- Dokumen dengan ID yang sama akan diperbarui, bukan diduplikasi.

## Struktur proyek

```
nota-dinas/
  public/
    assets/
      kemenimipas.jpeg          # logo untuk dokumen
      kemenimipas-emblem.png    # emblem untuk sidebar dan favicon
    templates/
      nodin_ttd.docx
      nodin_tanpa_ttd.docx
  src/
    main.jsx                    # entry, font Poppins, CSS
    App.jsx                     # routing
    index.css                   # Tailwind CSS v4
    styles/
      document.css              # layout A4 + aturan print
    layouts/
      AppLayout.jsx
    components/
      layout/Sidebar.jsx
      common/ComingSoon.jsx
      dashboard/
        StatCard.jsx
        StatusBadge.jsx
        Pagination.jsx
        RecentDocumentsTable.jsx
        DocumentDetailModal.jsx
      create/
        fieldStyles.js
        FormCard.jsx
        DynamicListEditor.jsx
        PetugasEditor.jsx
        SignatureSection.jsx
        fields/
          TextField.jsx
          TextAreaField.jsx
      preview/
        DocumentPreview.jsx     # pratinjau 3 halaman A4 + auto-scale
    hooks/
      useDocuments.js           # state dokumen reaktif
      useNotaDinasForm.js       # state form dan aksi simpan/unduh/cetak
    lib/
      defaults.js               # data awal dan label petugas
      documents.js              # store localStorage, statistik, tanggal
      merge.js                  # pemetaan data, generate DOCX, unduhan
    pages/
      DashboardPage.jsx
      CreateNotaDinasPage.jsx
      DraftPage.jsx
      HistoryPage.jsx
  vite.config.js
  package.json
```

## Verifikasi

- `npm run lint` dan `npm run build` berhasil.
- Generate DOCX dengan dan tanpa blok tanda tangan terbuka sebagai 3 halaman di Word.
- Cetak dari browser (Chrome) menghasilkan 3 halaman A4: Nota Dinas, Lampiran I, Lampiran II.
- Alur utama sudah dicoba: simpan draft, unduh Word, dashboard terbarui, modal detail,
  buka dokumen di form, dan hapus dokumen.

## Rencana berikutnya

- **Draft**: daftar dokumen berstatus draft, buka di form, dan hapus.
- **History**: daftar dokumen tercetak dengan pencarian dan filter.
- **Supabase**: autentikasi, database dokumen, storage file, dan penomoran surat.
- **Jenis surat lain**: Surat Undangan, Surat Keterangan, dan Surat Tugas.
- **Dark mode** untuk tombol Light di sidebar.
