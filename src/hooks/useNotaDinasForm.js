import { useEffect, useState } from 'react'
import { DEFAULT_DATA, PETUGAS_LABELS } from '../lib/defaults.js'
import {
  DOCUMENT_STATUS,
  createDocumentId,
  createDocument,
  formatTanggal,
  parseTanggal,
  updateDocument,
} from '../lib/documents.js'
import { getErrorMessage } from '../lib/errors.js'
import { cleanList, downloadBytes, generateDocx, suggestFilename } from '../lib/merge.js'
import { getMissingNotaDinasFields, SIFAT_OPTIONS } from '../lib/validateNotaDinas.js'

const STORAGE_KEY = 'nodin-draft-v1'
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

export function normalizeFormData(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  return {
    ...DEFAULT_DATA,
    ...source,
    sifat: SIFAT_OPTIONS.includes(source.sifat) ? source.sifat : DEFAULT_DATA.sifat,
    yth: Array.isArray(source.yth) ? source.yth : DEFAULT_DATA.yth,
    acara: Array.isArray(source.acara) ? source.acara : DEFAULT_DATA.acara,
    petugas: PETUGAS_LABELS.map((_, index) =>
      typeof source.petugas?.[index] === 'string'
        ? source.petugas[index]
        : DEFAULT_DATA.petugas[index],
    ),
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeFormData(JSON.parse(raw))
  } catch {
    /* localStorage tidak tersedia / rusak -> pakai default */
  }
  return DEFAULT_DATA
}

function loadInitialState(docId, document) {
  if (docId) {
    const doc = document
    if (doc) {
      if (doc.data) {
        return { data: normalizeFormData(doc.data), currentDocId: doc.id }
      }
      return {
        data: normalizeFormData({
          ...DEFAULT_DATA,
          nomor: doc.nomor || DEFAULT_DATA.nomor,
          tanggal: doc.tanggal ? formatTanggal(doc.tanggal) : DEFAULT_DATA.tanggal,
          yth: doc.tujuan
            ? doc.tujuan
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)
            : DEFAULT_DATA.yth,
        }),
        currentDocId: doc.id,
      }
    }
  }
  return { data: loadDraft(), currentDocId: null }
}

export function useNotaDinasForm(docId, document) {
  const [initial] = useState(() => loadInitialState(docId, document))
  const [data, setData] = useState(initial.data)
  const [currentDocId, setCurrentDocId] = useState(initial.currentDocId)
  const [correctionOfId] = useState(document?.correctionOfId ?? null)
  const [correctionReason] = useState(document?.correctionReason ?? null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* abaikan */
    }
  }, [data])

  const patch = (key, value) => {
    setData((current) => ({ ...current, [key]: value }))
  }

  const setListItem = (key, index, value) => {
    setData((current) => ({
      ...current,
      [key]: current[key].map((item, i) => (i === index ? value : item)),
    }))
  }

  const addListItem = (key) => {
    setData((current) => ({ ...current, [key]: [...current[key], ''] }))
  }

  const removeListItem = (key, index) => {
    setData((current) => ({
      ...current,
      [key]: current[key].filter((_, i) => i !== index),
    }))
  }

  const moveListItem = (key, index, direction) => {
    setData((current) => {
      const target = index + direction
      if (target < 0 || target >= current[key].length) return current
      const list = [...current[key]]
      ;[list[index], list[target]] = [list[target], list[index]]
      return { ...current, [key]: list }
    })
  }

  const setPetugas = (index, value) => {
    setData((current) => ({
      ...current,
      petugas: current.petugas.map((item, i) => (i === index ? value : item)),
    }))
  }

  const resetToDefault = () => {
    setData(DEFAULT_DATA)
    if (!correctionOfId) setCurrentDocId(null)
    setFeedback(null)
  }

  const persistDocument = async (status) => {
    const yth = cleanList(data.yth)
    const id = currentDocId ?? createDocumentId()
    const documentData = {
      id,
      nomor: data.nomor.trim() || 'Tanpa Nomor',
      jenis: 'Nota Dinas',
      tujuan: yth.join(', ') || '—',
      tanggal: parseTanggal(data.tanggal),
      status: currentDocId ? status : DOCUMENT_STATUS.DRAFT,
      data: { ...data },
      correctionOfId,
      correctionReason,
    }
    let saved = currentDocId
      ? await updateDocument(documentData)
      : await createDocument(documentData)
    setCurrentDocId(saved.id)
    if (status !== DOCUMENT_STATUS.DRAFT && saved.status !== status) {
      saved = await updateDocument({ ...documentData, id: saved.id, status })
    }
    setCurrentDocId(saved.id)
    return saved
  }

  const handleSaveDraft = async () => {
    setBusy(true)
    setFeedback(null)
    try {
      await persistDocument(DOCUMENT_STATUS.DRAFT)
      setFeedback({
        type: 'success',
        title: 'Draft berhasil disimpan',
        description: 'Dokumen tersimpan di database dan dapat dilanjutkan dari halaman Draft.',
        confirmLabel: 'Selesai',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'Draft gagal disimpan',
        description: getErrorMessage(err),
        confirmLabel: 'Tutup',
      })
    } finally {
      setBusy(false)
    }
  }

  const handleDownload = async () => {
    const missing = getMissingNotaDinasFields(data)
    if (missing.length > 0) {
      setFeedback({
        type: 'warning',
        title: 'Data belum lengkap',
        description: 'Lengkapi bagian berikut sebelum mengunduh dokumen:',
        details: missing,
        confirmLabel: 'Saya mengerti',
      })
      return
    }

    setBusy(true)
    setFeedback(null)
    try {
      const bytes = await generateDocx(data)
      await persistDocument(DOCUMENT_STATUS.TERCETAK)
      downloadBytes(bytes, `${suggestFilename(data)}.docx`, DOCX_MIME)
      setFeedback({
        type: 'success',
        title: 'Dokumen berhasil diunduh',
        description: 'File Word sudah diunduh dan dokumen tersimpan di Riwayat.',
        confirmLabel: 'Selesai',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'Dokumen gagal diunduh',
        description: getErrorMessage(err),
        confirmLabel: 'Tutup',
      })
    } finally {
      setBusy(false)
    }
  }

  const confirmPrint = async () => {
    setBusy(true)
    setFeedback(null)
    try {
      await persistDocument(DOCUMENT_STATUS.TERCETAK)
      window.print()
      setFeedback({
        type: 'success',
        title: 'Dokumen siap dicetak',
        description: 'Dokumen tersimpan di Riwayat. Jika belum dicetak, kamu bisa mencetaknya kapan saja dari halaman Riwayat.',
        confirmLabel: 'Selesai',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        title: 'Dokumen gagal disiapkan',
        description: getErrorMessage(err),
        confirmLabel: 'Tutup',
      })
    } finally {
      setBusy(false)
    }
  }

  const handlePrint = () => {
    const missing = getMissingNotaDinasFields(data)
    if (missing.length > 0) {
      setFeedback({
        type: 'warning',
        title: 'Data belum lengkap',
        description: 'Lengkapi bagian berikut sebelum mencetak atau menyimpan PDF:',
        details: missing,
        confirmLabel: 'Saya mengerti',
        continueLabel: 'Tetap Cetak',
        onContinue: () => { void confirmPrint() },
      })
      return
    }

    setFeedback({
      type: 'success',
      title: 'Data sudah lengkap',
      description: 'Dokumen akan disimpan ke Riwayat sebelum dialog cetak dibuka.',
      confirmLabel: 'Lanjut Cetak',
      cancelLabel: 'Batal',
      onConfirm: () => { void confirmPrint() },
    })
  }

  return {
    data,
    currentDocId,
    correctionOfId,
    correctionReason,
    busy,
    feedback,
    closeFeedback: () => setFeedback(null),
    patch,
    setListItem,
    addListItem,
    removeListItem,
    moveListItem,
    setPetugas,
    resetToDefault,
    handleSaveDraft,
    handleDownload,
    handlePrint,
  }
}
