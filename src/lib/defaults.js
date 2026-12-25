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
  acara: [''],
  petugas: createDefaultPetugas(),
  ttdAktif: false,
  ttd_jabatan: '',
  ttd_nama: '',
}
