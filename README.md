# Portal Surat Dinas — Rutan Kelas IIB Kebumen

Aplikasi web untuk membuat, menyimpan, dan memantau Nota Dinas di Rutan Kelas IIB Kebumen.
Dibangun dengan React 19, Vite, Tailwind CSS v4, dan font Poppins menggunakan JavaScript murni.

## Fitur

### Dashboard (`/`)
- Tiga kartu ringkasan: jumlah surat tercetak, surat di draft, dan nomor surat terakhir.
- Tabel **Dokumen Terkini** menampilkan maksimal lima dokumen terbaru tanpa pagination.
- Ikon detail membuka informasi dokumen; draft dapat dilanjutkan dari halaman Draft.
- Penghapusan draft tersedia dari halaman Draft, bukan Dashboard.

### Buat Nota Dinas (`/buat-surat`)
- Form lengkap: identitas surat, daftar Yth yang bisa ditambah/diurutkan/dihapus, isi surat,
  susunan acara (Lampiran I), susunan petugas (Lampiran II) dengan jabatan yang bisa diubah
  serta baris yang bisa ditambah/diurutkan/dihapus, dan blok tanda tangan.
- Centang **Tampilkan e-sign dan logo KEMENIMIPAS** hanya mengatur tampilnya teks
  `${ttd_pengirim}` di kiri dan logo KEMENIMIPAS. Jika dimatikan, jabatan dan nama penanda
  tangan tetap tampil di halaman 1 serta Lampiran II.
- Form baru dan **Reset Form** sudah memuat susunan acara bawaan (17 item) serta jabatan dan nama
  penanda tangan bawaan (`Kepala Rutan,` / `HERI MUJIONO`); semua item tetap bisa diedit,
  dihapus, ditambah, dan diurutkan. Isian lain tetap kosong dengan placeholder petunjuk.
- Pratinjau A4 tiga halaman yang diperbarui langsung mengikuti isian.
- **Simpan Draft**, **Unduh Word (.docx)**, dan **Cetak / Simpan PDF**.
- Draft tersimpan setelah pengguna memilih **Simpan Draft**.
- Membuka dokumen tersimpan lewat `/buat-surat?doc=<id>`.
- Cetak ulang atau unduh ulang tersedia dari form dan Riwayat; surat berstatus Tercetak tidak diedit.
- Nomor surat pada dokumen terbit harus unik per akun (tanpa membedakan kapital dan spasi tepi),
  kecuali koreksi tertaut yang boleh memakai nomor asal atau nomor baru. Nomor koreksi yang baru
  tetap harus unik terhadap surat lain. Cetak ulang dari Riwayat tetap memakai arsip dan nomor yang sama.

### Riwayat
- Menampilkan arsip dokumen berstatus **Tercetak** dengan aksi detail, Word, PDF, dan koreksi tertaut.
- Tidak ada aksi hapus di Riwayat agar arsip terbit dan relasi koreksi tetap terjaga.
- Draft dapat dihapus dari halaman Draft; arsip terbit tidak diedit langsung.
- Penandaan pembatalan baru belum tersedia di SiNadi.

### Dokumen Word & PDF
- Dua template Word tiga halaman A4 dengan jabatan dan nama penanda tangan di halaman 1 serta
  Lampiran II: versi dengan token `${ttd_pengirim}` untuk e-sign dan logo KEMENIMIPAS, serta
  versi tanpa keduanya (nama dan jabatan tetap tampil). Judul Lampiran II memakai jarak baris 1.5.
- Placeholder diisi otomatis. Header Lampiran I & II mengikuti judul dari kolom **Hal**, nomor
  dari kolom **Nomor**, dan tanggal dari kolom **Tanggal**. Tabel petugas Lampiran II mengikuti
  jumlah dan urutan baris di form.
- Pratinjau memakai layout A4 yang sama dengan hasil cetak, dengan `@page` A4 tanpa margin.

## Status pengembangan

| Modul | Status | Keterangan |
| --- | --- | --- |
| App shell & navigasi | Selesai | Top navigation, layout, routing |
| Dashboard | Selesai | Statistik, lima dokumen terbaru, modal detail |
| Buat Nota Dinas | Selesai | Form dengan default acara & tanda tangan, pratinjau, simpan draft, unduh Word, cetak PDF |
| Penyimpanan data | Selesai | Supabase Auth, Database, dan Row Level Security |
| Halaman Draft | Selesai | Lanjutkan dan hapus draft |
| Halaman Riwayat | Selesai | Arsip tetap, cetak ulang, ekspor Word/PDF, koreksi tertaut |
| Jenis surat lain | Belum | Undangan, Keterangan, Tugas |
| Dark mode | Selesai | Toggle tema Light/Dark di top navigation; preferensi disimpan |

## Teknologi

- React 19 + Vite 8 (JavaScript)
- React Router
- Tailwind CSS v4 + `@fontsource/poppins`
- `lucide-react`
- `docx-templates` + `jszip` untuk pembuatan file Word di browser

## Menjalankan aplikasi

Gunakan Node.js `20.19+` atau `22.12+` (disarankan Node.js 22 LTS). Siapkan file `.env` dari
`.env.example`, lalu isi URL Supabase dan publishable key sebelum menjalankan aplikasi.

```bash
npm ci
npm run dev      # jalankan development server
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
npm run lint     # cek ESLint
```

## Halaman

| Route | Halaman | Keterangan |
| --- | --- | --- |
| `/` | Dashboard | Statistik, lima dokumen terbaru, modal detail |
| `/buat-surat` | Buat Nota Dinas | Form, pratinjau A4, aksi simpan/unduh/cetak |
| `/buat-surat?doc=<id>` | Buat Nota Dinas | Membuka data dokumen tersimpan ke dalam form |
| `/draft` | Draft | Daftar draft, lanjutkan, dan hapus |
| `/history` | Riwayat | Daftar arsip, cetak ulang, ekspor, dan koreksi |

## Penyimpanan data

Data akun dan dokumen disimpan di Supabase. Form baru dimulai kosong; data masuk ke database setelah memilih **Simpan Draft**, **Unduh Word**, atau melanjutkan aksi cetak.

- `documents` — tabel Supabase untuk data Nota Dinas dan metadata arsip.
- `document_cancellations` — catatan lama yang sudah tersimpan tetap ditampilkan; pencatatan baru
  melalui UI dinonaktifkan sampai prosedur pembatalan ditentukan.

### Migrasi database

Untuk proyek Supabase baru, jalankan isi file SQL berikut melalui **SQL Editor**, satu per satu
sesuai urutan. Pastikan setiap query berhasil sebelum menjalankan file berikutnya:

1. `supabase/migrations/202612230000_documents_base.sql`
2. `supabase/migrations/202612230001_auditable_document_history.sql`
3. `supabase/migrations/202612230002_unique_issued_document_numbers.sql`
4. `supabase/migrations/202612230003_allow_same_number_for_corrections.sql`
5. `supabase/migrations/202612230004_allow_editing_correction_number.sql`

Migrasi `202612240001_allow_deleting_unlinked_issued_documents.sql` sudah dihapus dari repo bersama fitur hapus Riwayat; jangan jalankan dari catatan lama.

Alur simpan dari halaman Buat Nota Dinas:

- **Simpan Draft** → menyimpan dokumen berstatus `Draft`.
- **Unduh Word** → membuat file `.docx` dan menyimpan surat ke Riwayat dengan status
  **Tercetak**, termasuk jika isian belum lengkap. Gunakan aksi koreksi dari Riwayat untuk
  melengkapi atau memperbaiki surat.
- **Cetak / Simpan PDF** → menyimpan dokumen ke Riwayat lalu membuka dialog cetak browser.
  Dokumen berstatus **Tercetak** tetap bisa dicetak atau diunduh ulang tanpa mengubah arsip.
  Jika isian belum lengkap, PDF tetap dapat dicetak dan surat tetap masuk Riwayat sebagai
  **Tercetak**; gunakan aksi koreksi dari Riwayat untuk melengkapi atau memperbaiki isinya.
- Draft diperbarui berdasarkan ID; surat terbit tidak diubah. Cetak ulang memakai arsip yang sama.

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
      layout/TopNavigation.jsx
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
      documents.js              # API Supabase dokumen, status arsip, tanggal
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
- Generate DOCX dengan dan tanpa blok tanda tangan dirender Word sebagai 3 halaman A4: Nota Dinas, Lampiran I, Lampiran II, dengan token `${ttd_pengirim}` di halaman 1 dan Lampiran II.
- Cetak dari browser (Chrome) menghasilkan 3 halaman A4 yang sama: Nota Dinas, Lampiran I, Lampiran II.
- Alur simpan draft, unduh Word/PDF, detail, dan koreksi tertaut sudah divalidasi pada iterasi sebelumnya.
- Tidak ada test files di repo saat ini; selalu jalankan lint/build dan uji alur yang disentuh.

## Rencana berikutnya

- Jika menambah jenis surat, lanjutkan pola form, pratinjau, template DOCX, dan validasi yang sudah ada.
- Pertimbangkan test integrasi untuk alur simpan/koreksi dan migrasi nomor; repo saat ini belum memiliki test files.
- Jangan tambahkan hapus arsip ke Riwayat tanpa keputusan pengguna dan desain relasi yang jelas.
