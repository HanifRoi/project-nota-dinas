import { useEffect, useState } from 'react'
import { DEFAULT_DATA, PETUGAS_LABELS } from '../lib/defaults.js'
import {
  DOCUMENT_STATUS,
  createDocumentId,
  formatTanggal,
  parseTanggal,
  saveDocument,
} from '../lib/documents.js'
import { cleanList, downloadBytes, generateDocx, suggestFilename } from '../lib/merge.js'

const STORAGE_KEY = 'nodin-draft-v1'
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

export function normalizeFormData(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  return {
    ...DEFAULT_DATA,
    ...source,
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
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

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
    setCurrentDocId(null)
    setNotice(null)
    setError(null)
  }

  const persistDocument = async (status) => {
    const yth = cleanList(data.yth)
    const saved = await saveDocument({
      id: currentDocId ?? createDocumentId(),
      nomor: data.nomor.trim() || 'Tanpa Nomor',
      jenis: 'Nota Dinas',
      tujuan: yth.join(', ') || '—',
      tanggal: parseTanggal(data.tanggal),
      status,
      data: { ...data },
    })
    setCurrentDocId(saved.id)
    return saved
  }

  const handleSaveDraft = async () => {
    setBusy(true)
    setError(null)
    try {
      await persistDocument(DOCUMENT_STATUS.DRAFT)
      setNotice('Draft berhasil disimpan.')
    } catch (err) {
      setNotice(null)
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const handleDownload = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const bytes = await generateDocx(data)
      downloadBytes(bytes, `${suggestFilename(data)}.docx`, DOCX_MIME)
      await persistDocument(DOCUMENT_STATUS.TERCETAK)
      setNotice('Word berhasil diunduh dan dokumen tercatat di riwayat.')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const handlePrint = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await persistDocument(DOCUMENT_STATUS.TERCETAK)
      setNotice('Dokumen tercatat di riwayat.')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
      window.print()
    }
  }

  return {
    data,
    currentDocId,
    busy,
    error,
    notice,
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
