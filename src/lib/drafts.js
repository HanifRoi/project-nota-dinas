const REQUIRED_TEXT_FIELDS = [
  'nomor',
  'dari',
  'sifat',
  'hal',
  'lampiran',
  'tanggal',
  'surat_dari',
  'surat_nomor',
  'surat_tanggal',
  'surat_hal',
  'peserta',
  'kegiatan',
  'acara_hari',
  'acara_tanggal',
  'acara_waktu',
  'acara_tempat',
  'pakaian',
]

export function getDraftPerihal(document) {
  const perihal = typeof document.data?.hal === 'string' ? document.data.hal.trim() : ''
  return perihal || document.jenis || 'Tanpa Perihal'
}

export function getDraftUpdatedAt(document) {
  return document.updatedAt || document.createdAt || document.tanggal || ''
}

export function isDraftComplete(document) {
  const data = document.data
  if (!data) return false

  const hasRequiredText = REQUIRED_TEXT_FIELDS.every(
    (field) => typeof data[field] === 'string' && data[field].trim().length > 0,
  )
  const hasRecipient =
    Array.isArray(data.yth) && data.yth.some((item) => typeof item === 'string' && item.trim())
  const hasAgenda =
    Array.isArray(data.acara) && data.acara.some((item) => typeof item === 'string' && item.trim())

  return hasRequiredText && hasRecipient && hasAgenda
}
