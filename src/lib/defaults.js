/** Label jabatan bawaan pada tabel Lampiran II (tetap dapat diubah pengguna). */
export const PETUGAS_LABELS = [
  'Inspektur Upacara',
  'Perwira Upacara',
  'Komandan Upacara',
  'Komandan Pleton Pegawai',
  'Komandan Pleton WBP',
  'Pembawa Acara',
  'Ajudan Inspektur Upacara',
  'Pengibar Bendera Merah Putih',
  'Pembacaan Pesan-pesan Pahlawan',
  'Pembaca Teks UUD 1945',
  'Pembaca Doa',
  'Dokumentasi dan Pelaporan',
  'Sound System',
]

export function createDefaultPetugas() {
  return PETUGAS_LABELS.map((jabatan) => ({ jabatan, nama: '' }))
}

/** Susunan acara bawaan (Lampiran I); tetap dapat diedit, dihapus, ditambah, dan diurutkan. */
export const DEFAULT_ACARA_LABELS = [
  'KOMANDAN UPACARA MEMASUKI LAPANGAN UPACARA\n(Dibacakan susunan petugas)',
  'LAPORAN PERWIRA UPACARA KEPADA INSPEKTUR UPACARA',
  'INSPEKTUR UPACARA MEMASUKI LAPANGAN UPACARA',
  'PENGHORMATAN KEPADA INSPEKTUR UPACARA, DIPIMPIN OLEH KOMANDAN UPACARA',
  'LAPORAN KOMANDAN UPACARA KEPADA INSPEKTUR UPACARA',
  'PENGIBARAN BENDERA MERAH PUTIH, DIIRINGI LAGU KEBANGSAAN INDONESIA RAYA',
  'MENGHENINGKAN CIPTA, DIPIMPIN OLEH INSPEKTUR UPACARA',
  'PEMBACAAN TEKS PANCASILA DIIKUTI SELURUH PESERTA UPACARA',
  'PEMBACAAN TEKS UNDANG-UNDANG DASAR NEGARA REPUBLIK INDONESIA TAHUN 1945 DAN SEJARAH SINGKAT HARI IBU',
  'DIPERDENGARKAN LAGU HIMNE HARI IBU',
  'AMANAT INSPEKTUR UPACARA',
  'DIPERDENGARKAN LAGU MARS HARI IBU',
  'PEMBACAAN DOA',
  'LAPORAN KOMANDAN UPACARA KEPADA INSPEKTUR UPACARA',
  'PENGHORMATAN KEPADA INSPEKTUR UPACARA, DIPIMPIN OLEH KOMANDAN UPACARA',
  'INSPEKTUR UPACARA DAPAT MENINGGALKAN TEMPAT UPACARA',
  'UPACARA SELESAI, KOMANDAN UPACARA DAPAT MEMBUBARKAN BARISANNYA',
]

export function createDefaultAcara() {
  return [...DEFAULT_ACARA_LABELS]
}

export const DEFAULT_TTD_JABATAN = 'Kepala Rutan,'
export const DEFAULT_TTD_NAMA = 'HERI MUJIONO'

export const EMPTY_DATA = {
  nomor: '',
  yth: [''],
  dari: '',
  sifat: '',
  hal: '',
  lampiran: '',
  tanggal: '',
  surat_dari: '',
  surat_nomor: '',
  surat_tanggal: '',
  surat_hal: '',
  peserta: '',
  kegiatan: '',
  acara_hari: '',
  acara_tanggal: '',
  acara_waktu: '',
  acara_tempat: '',
  pakaian: '',
  acara: createDefaultAcara(),
  petugas: createDefaultPetugas(),
  ttdAktif: true,
  ttd_jabatan: DEFAULT_TTD_JABATAN,
  ttd_nama: DEFAULT_TTD_NAMA,
}
