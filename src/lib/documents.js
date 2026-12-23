import { supabase } from './supabase.js'

export const DOCUMENTS_CHANGED_EVENT = 'nota-dinas:documents-changed'

export const DOCUMENT_STATUS = {
  TERCETAK: 'Tercetak',
  DRAFT: 'Draft',
  ERROR: 'Error',
}

function requireSupabase() {
  if (!supabase) throw new Error('Konfigurasi Supabase belum tersedia.')
  return supabase
}

function notifyChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DOCUMENTS_CHANGED_EVENT))
  }
}

function fromDatabase(row) {
  return {
    id: row.id,
    nomor: row.nomor,
    jenis: row.jenis,
    tujuan: row.tujuan,
    tanggal: row.tanggal,
    status: row.status,
    data: row.data,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listDocuments() {
  const client = requireSupabase()
  const { data, error } = await client
    .from('documents')
    .select('id, nomor, jenis, tujuan, tanggal, status, data, created_at, updated_at')
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data.map(fromDatabase)
}

export function createDocumentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  throw new Error('Browser ini tidak mendukung pembuatan ID dokumen yang aman.')
}

export async function saveDocument(document) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('documents')
    .upsert(
      {
        id: document.id ?? createDocumentId(),
        nomor: document.nomor,
        jenis: document.jenis,
        tujuan: document.tujuan,
        tanggal: document.tanggal || null,
        status: document.status,
        data: document.data ?? {},
      },
      { onConflict: 'id' },
    )
    .select('id, nomor, jenis, tujuan, tanggal, status, data, created_at, updated_at')
    .single()

  if (error) throw error
  notifyChange()
  return fromDatabase(data)
}

export async function deleteDocument(id) {
  const client = requireSupabase()
  const { error } = await client.from('documents').delete().eq('id', id)
  if (error) throw error
  notifyChange()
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
