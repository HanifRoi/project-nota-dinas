import { supabase } from './supabase.js'

export const DOCUMENTS_CHANGED_EVENT = 'nota-dinas:documents-changed'

export const DOCUMENT_STATUS = {
  TERCETAK: 'Tercetak',
  DRAFT: 'Draft',
  ERROR: 'Error',
}

export function withArchiveStatus(documents, cancellations) {
  const cancellationByDocumentId = new Map(
    cancellations.map((cancellation) => [cancellation.documentId, cancellation]),
  )
  const issuedCorrections = new Map()
  const pendingCorrectionIds = new Set()
  const documentsById = new Map(documents.map((document) => [document.id, document]))

  documents.forEach((document) => {
    if (!document.correctionOfId) return
    if (document.status === DOCUMENT_STATUS.TERCETAK) {
      issuedCorrections.set(document.correctionOfId, document)
    } else if (document.status === DOCUMENT_STATUS.DRAFT) {
      pendingCorrectionIds.add(document.correctionOfId)
    }
  })

  return documents.map((document) => {
    const cancellation = cancellationByDocumentId.get(document.id) ?? null
    const correction = issuedCorrections.get(document.id)
    const originalDocument = documentsById.get(document.correctionOfId)
    const archiveStatus =
      document.status !== DOCUMENT_STATUS.TERCETAK
        ? document.status
        : cancellation
          ? 'Dibatalkan'
          : correction
            ? 'Dikoreksi'
            : pendingCorrectionIds.has(document.id)
              ? 'Koreksi diproses'
              : DOCUMENT_STATUS.TERCETAK

    return {
      ...document,
      archiveStatus,
      cancellation,
      correctionOfNumber: originalDocument?.nomor ?? null,
      correctedByNumber: correction?.nomor ?? null,
      replacementCorrectionReason: correction?.correctionReason ?? null,
      hasPendingCorrection: pendingCorrectionIds.has(document.id),
      canDelete:
        document.status === DOCUMENT_STATUS.TERCETAK &&
        !document.correctionOfId &&
        !correction &&
        !pendingCorrectionIds.has(document.id) &&
        !cancellation,
    }
  })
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
    correctionOfId: row.correction_of_id,
    correctionReason: row.correction_reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listDocuments() {
  const client = requireSupabase()
  const { data, error } = await client
    .from('documents')
    .select('id, nomor, jenis, tujuan, tanggal, status, data, correction_of_id, correction_reason, created_at, updated_at')
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data.map(fromDatabase)
}

export async function listDocumentCancellations() {
  const client = requireSupabase()
  const { data, error } = await client
    .from('document_cancellations')
    .select('id, document_id, user_id, reason, created_at')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    documentId: row.document_id,
    userId: row.user_id,
    reason: row.reason,
    createdAt: row.created_at,
  }))
}

export async function cancelDocument(documentId, reason) {
  const client = requireSupabase()
  const { error } = await client.from('document_cancellations').insert({
    document_id: documentId,
    reason: reason.trim(),
  })

  if (error) throw error
  notifyChange()
}

export function createDocumentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  throw new Error('Browser ini tidak mendukung pembuatan ID dokumen yang aman.')
}

function toDatabaseDocument(document) {
  return {
    nomor: document.nomor,
    jenis: document.jenis,
    tujuan: document.tujuan,
    tanggal: document.tanggal || null,
    status: document.status,
    data: document.data ?? {},
    correction_of_id: document.correctionOfId ?? null,
    correction_reason: document.correctionReason ?? null,
  }
}

function throwDocumentWriteError(error, document) {
  if (
    error.code === '23505' &&
    `${error.message ?? ''} ${error.details ?? ''}`.includes(
      'documents_user_issued_number_unique_idx',
    )
  ) {
    throw new Error(
      `Nomor surat "${document.nomor}" sudah dipakai pada arsip akun ini. Gunakan nomor lain. Untuk mencetak salinan surat yang sama, cetak ulang dari Riwayat.`,
    )
  }
  throw error
}

export async function createDocument(document) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('documents')
    .insert({ ...toDatabaseDocument(document), id: document.id ?? createDocumentId() })
    .select('id, nomor, jenis, tujuan, tanggal, status, data, correction_of_id, correction_reason, created_at, updated_at')
    .single()

  if (error) throwDocumentWriteError(error, document)
  notifyChange()
  return fromDatabase(data)
}

export async function updateDocument(document) {
  if (!document.id) throw new Error('ID dokumen wajib diisi untuk memperbarui dokumen.')
  const client = requireSupabase()
  const { data, error } = await client
    .from('documents')
    .update(toDatabaseDocument(document))
    .eq('id', document.id)
    .select('id, nomor, jenis, tujuan, tanggal, status, data, correction_of_id, correction_reason, created_at, updated_at')
    .single()

  if (error) throwDocumentWriteError(error, document)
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
    latestNomor: latest?.nomor || '—',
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
