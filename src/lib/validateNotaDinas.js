import { cleanAcara, cleanList } from './merge.js'

export const SIFAT_OPTIONS = ['Sangat Segera', 'Segera', 'Penting', 'Biasa']

const REQUIRED_FIELDS = [
  ['nomor', 'Nomor Nota Dinas'],
  ['dari', 'Dari'],
  ['lampiran', 'Lampiran'],
  ['hal', 'Hal'],
  ['tanggal', 'Tanggal Nota Dinas'],
  ['surat_dari', 'Surat yang ditindaklanjuti (dari)'],
  ['surat_nomor', 'Nomor Surat yang ditindaklanjuti'],
  ['surat_tanggal', 'Tanggal Surat yang ditindaklanjuti'],
  ['surat_hal', 'Hal Surat yang ditindaklanjuti'],
  ['peserta', 'Peserta'],
  ['kegiatan', 'Nama Kegiatan'],
  ['acara_hari', 'Hari Kegiatan'],
  ['acara_tanggal', 'Tanggal Kegiatan'],
  ['acara_waktu', 'Waktu Kegiatan'],
  ['acara_tempat', 'Tempat Kegiatan'],
  ['pakaian', 'Pakaian'],
]

export function getMissingNotaDinasFields(data) {
  const missing = REQUIRED_FIELDS
    .filter(([key]) => typeof data[key] !== 'string' || !data[key].trim())
    .map(([, label]) => label)

  if (!SIFAT_OPTIONS.includes(data.sifat)) missing.push('Sifat')
  if (cleanList(Array.isArray(data.yth) ? data.yth : []).length === 0) {
    missing.push('Minimal satu tujuan (Yth)')
  }
  if (cleanAcara(Array.isArray(data.acara) ? data.acara : []).length === 0) {
    missing.push('Minimal satu susunan acara')
  }

  const petugas = Array.isArray(data.petugas) ? data.petugas : []
  if (petugas.length === 0) {
    missing.push('Minimal satu petugas')
  }
  petugas.forEach((item, index) => {
    const jabatan = typeof item?.jabatan === 'string' ? item.jabatan.trim() : ''
    const nama = typeof item?.nama === 'string' ? item.nama.trim() : ''
    if (!jabatan) missing.push(`Jabatan petugas baris ${index + 1}`)
    if (!nama) missing.push(`Nama petugas: ${jabatan || `baris ${index + 1}`}`)
  })

  if (data.ttdAktif) {
    if (typeof data.ttd_jabatan !== 'string' || !data.ttd_jabatan.trim()) {
      missing.push('Jabatan penanda tangan')
    }
    if (typeof data.ttd_nama !== 'string' || !data.ttd_nama.trim()) {
      missing.push('Nama penanda tangan')
    }
  }

  return missing
}
