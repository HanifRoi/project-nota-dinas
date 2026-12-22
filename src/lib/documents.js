export const STORAGE_KEY = 'nota-dinas:documents:v1'
export const DOCUMENTS_CHANGED_EVENT = 'nota-dinas:documents-changed'

export const DOCUMENT_STATUS = {
  TERCETAK: 'Tercetak',
  DRAFT: 'Draft',
  ERROR: 'Error',
}

const SEED_DOCUMENTS = [
  {
    id: 'seed-1',
    nomor: 'WP.13.PAS.38/UM.03.01/12/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Kepala Kantor Wilayah',
    tanggal: '2026-12-20',
    status: DOCUMENT_STATUS.TERCETAK,
    data: null,
    createdAt: '2026-12-20T08:00:00.000Z',
    updatedAt: '2026-12-20T08:00:00.000Z',
  },
  {
    id: 'seed-2',
    nomor: 'WP.13.PAS.38/UM.03.01/11/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Seluruh Pegawai',
    tanggal: '2026-12-18',
    status: DOCUMENT_STATUS.DRAFT,
    data: null,
    createdAt: '2026-12-18T09:30:00.000Z',
    updatedAt: '2026-12-18T09:30:00.000Z',
  },
  {
    id: 'seed-3',
    nomor: 'WP.13.PAS.38/UM.03.01/10/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Kepala Rutan Kelas IIB Kebumen',
    tanggal: '2026-12-15',
    status: DOCUMENT_STATUS.TERCETAK,
    data: null,
    createdAt: '2026-12-15T10:15:00.000Z',
    updatedAt: '2026-12-15T10:15:00.000Z',
  },
  {
    id: 'seed-4',
    nomor: 'WP.13.PAS.38/UM.03.01/09/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Peserta Magang',
    tanggal: '2026-12-12',
    status: DOCUMENT_STATUS.ERROR,
    data: null,
    createdAt: '2026-12-12T11:00:00.000Z',
    updatedAt: '2026-12-12T11:00:00.000Z',
  },
  {
    id: 'seed-5',
    nomor: 'WP.13.PAS.38/UM.03.01/08/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Pejabat Struktural',
    tanggal: '2026-12-10',
    status: DOCUMENT_STATUS.TERCETAK,
    data: null,
    createdAt: '2026-12-10T08:45:00.000Z',
    updatedAt: '2026-12-10T08:45:00.000Z',
  },
  {
    id: 'seed-6',
    nomor: 'WP.13.PAS.38/UM.03.01/07/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Mahasiswa PPL',
    tanggal: '2026-12-08',
    status: DOCUMENT_STATUS.TERCETAK,
    data: null,
    createdAt: '2026-12-08T13:20:00.000Z',
    updatedAt: '2026-12-08T13:20:00.000Z',
  },
  {
    id: 'seed-7',
    nomor: 'WP.13.PAS.38/UM.03.01/06/2026',
    jenis: 'Nota Dinas',
    tujuan: 'Seluruh Pegawai',
    tanggal: '2026-12-05',
    status: DOCUMENT_STATUS.DRAFT,
    data: null,
    createdAt: '2026-12-05T07:10:00.000Z',
    updatedAt: '2026-12-05T07:10:00.000Z',
  },
]

function notifyChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DOCUMENTS_CHANGED_EVENT))
  }
}

function getSeedDocuments() {
  return SEED_DOCUMENTS.map((doc) => ({ ...doc }))
}

function persistDocuments(documents) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(documents))
  notifyChange()
}

export function loadDocuments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      const seeded = getSeedDocuments()
      persistDocuments(seeded)
      return seeded
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return getSeedDocuments()
  }
}

export function createDocumentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function saveDocument(document) {
  const documents = loadDocuments()
  const now = new Date().toISOString()
  const index = documents.findIndex((item) => item.id === document.id)

  if (index >= 0) {
    const updated = {
      ...documents[index],
      ...document,
      id: documents[index].id,
      createdAt: documents[index].createdAt ?? now,
      updatedAt: now,
    }
    const next = [...documents]
    next[index] = updated
    persistDocuments(next)
    return updated
  }

  const created = {
    ...document,
    id: document.id ?? createDocumentId(),
    createdAt: document.createdAt ?? now,
    updatedAt: now,
  }
  persistDocuments([created, ...documents])
  return created
}

export function deleteDocument(id) {
  const next = loadDocuments().filter((item) => item.id !== id)
  persistDocuments(next)
  return next
}

export function resetDocumentsToSeed() {
  const seeded = getSeedDocuments()
  persistDocuments(seeded)
  return seeded
}

export function getDocumentStats(documents) {
  const tercetak = documents.filter((doc) => doc.status === DOCUMENT_STATUS.TERCETAK).length
  const draft = documents.filter((doc) => doc.status === DOCUMENT_STATUS.DRAFT).length
  const latest = [...documents].sort(
    (a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0),
  )[0]

  return {
    tercetak,
    draft,
    latestNomor: latest?.nomor ?? '—',
  }
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export function formatTanggal(value) {
  if (!value) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value))
  if (!match) return String(value)
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!MONTHS[month - 1]) return String(value)
  return `${day} ${MONTHS[month - 1]} ${year}`
}

/** Ubah tanggal Indonesia ("20 Desember 2026") menjadi ISO (YYYY-MM-DD) untuk penyimpanan. */
export function parseTanggal(value) {
  if (!value) return ''
  const text = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10)
  const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(text)
  if (!match) return text
  const monthIndex = MONTHS.findIndex(
    (month) => month.toLowerCase() === match[2].toLowerCase(),
  )
  if (monthIndex < 0) return text
  return `${match[3]}-${String(monthIndex + 1).padStart(2, '0')}-${String(Number(match[1])).padStart(2, '0')}`
}
