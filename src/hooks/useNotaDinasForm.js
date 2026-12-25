import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EMPTY_DATA, PETUGAS_LABELS, createDefaultPetugas } from '../lib/defaults.js'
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

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

function normalizePetugas(raw) {
  if (!Array.isArray(raw)) return createDefaultPetugas()
  return raw.map((item, index) => {
    if (typeof item === 'string') {
      return { jabatan: PETUGAS_LABELS[index] ?? '', nama: item }
    }
    if (item && typeof item === 'object') {
      return {
        jabatan: typeof item.jabatan === 'string' ? item.jabatan : '',
        nama: typeof item.nama === 'string' ? item.nama : '',
      }
    }
    return { jabatan: PETUGAS_LABELS[index] ?? '', nama: '' }
  })
}

export function normalizeFormData(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  return {
    ...EMPTY_DATA,
    ...source,
    sifat: SIFAT_OPTIONS.includes(source.sifat) ? source.sifat : EMPTY_DATA.sifat,
    yth: Array.isArray(source.yth) ? source.yth : [...EMPTY_DATA.yth],
    acara: Array.isArray(source.acara)
      ? source.acara.map((item) => (typeof item === 'string' ? item : ''))
      : [...EMPTY_DATA.acara],
    petugas: normalizePetugas(source.petugas),
  }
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
          ...EMPTY_DATA,
          nomor: doc.nomor || '',
          tanggal: doc.tanggal ? formatTanggal(doc.tanggal) : '',
          yth: doc.tujuan
            ? doc.tujuan
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)
            : [...EMPTY_DATA.yth],
        }),
        currentDocId: doc.id,
      }
    }
  }
  return { data: normalizeFormData(EMPTY_DATA), currentDocId: null }
}

export function useNotaDinasForm(docId, document) {
  const navigate = useNavigate()
  const [initial] = useState(() => loadInitialState(docId, document))
  const [data, setData] = useState(initial.data)
  const [currentDocId, setCurrentDocId] = useState(initial.currentDocId)
  const [documentStatus, setDocumentStatus] = useState(
    initial.currentDocId ? document?.status ?? DOCUMENT_STATUS.DRAFT : DOCUMENT_STATUS.DRAFT,
  )
  const [correctionOfId] = useState(document?.correctionOfId ?? null)
  const [correctionReason] = useState(document?.correctionReason ?? null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)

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

  const setPetugasField = (index, field, value) => {
    setData((current) => ({
      ...current,
      petugas: current.petugas.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addPetugas = () => {
    setData((current) => ({
      ...current,
      petugas: [...current.petugas, { jabatan: '', nama: '' }],
    }))
  }

  const removePetugas = (index) => {
    setData((current) => ({
      ...current,
      petugas: current.petugas.filter((_, i) => i !== index),
    }))
  }

  const movePetugas = (index, direction) => {
    setData((current) => {
      const target = index + direction
      if (target < 0 || target >= current.petugas.length) return current
      const petugas = [...current.petugas]
      ;[petugas[index], petugas[target]] = [petugas[target], petugas[index]]
      return { ...current, petugas }
    })
  }

  const resetToBlank = () => {
    setData(normalizeFormData(EMPTY_DATA))
    setFeedback(null)
  }

  const persistDocument = async (status) => {
    const yth = cleanList(data.yth)
    const id = currentDocId ?? createDocumentId()
    const documentData = {
      id,
      nomor: data.nomor.trim() || (status === DOCUMENT_STATUS.TERCETAK ? '' : 'Tanpa Nomor'),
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
    setDocumentStatus(saved.status)
    return saved
  }

  const showIssuedDocumentNotice = () => {
    setFeedback({
      type: 'warning',
      title: 'Surat sudah tersimpan di Riwayat',
      description:
        'Surat berstatus Tercetak tidak dapat disimpan kembali sebagai draft atau diedit. Jika isi perlu diubah, buat koreksi dari Riwayat.',
      confirmLabel: 'Buka Riwayat',
      onConfirm: () => navigate('/history'),
    })
  }

  const handleSaveDraft = async () => {
    if (documentStatus === DOCUMENT_STATUS.TERCETAK) {
      showIssuedDocumentNotice()
      return
    }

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
    const alreadyIssued = documentStatus === DOCUMENT_STATUS.TERCETAK
    setBusy(true)
    setFeedback(null)
    try {
      const bytes = await generateDocx(data)
      if (!alreadyIssued) {
        await persistDocument(DOCUMENT_STATUS.TERCETAK)
      }
      downloadBytes(bytes, `${suggestFilename(data)}.docx`, DOCX_MIME)
      setFeedback({
        type: missing.length === 0 ? 'success' : 'warning',
        title: missing.length === 0 ? 'Dokumen berhasil diunduh' : 'Word diunduh, data belum lengkap',
        description:
          missing.length > 0
            ? alreadyIssued
              ? 'File Word berhasil diunduh. Arsip di Riwayat tidak diubah; gunakan aksi koreksi untuk melengkapi atau memperbaiki surat.'
              : 'File Word berhasil diunduh dan surat tersimpan di Riwayat dengan status Tercetak. Gunakan aksi koreksi untuk melengkapi atau memperbaiki surat.'
            : alreadyIssued
              ? 'File Word berhasil diunduh. Arsip yang sudah tersimpan di Riwayat tidak diubah.'
              : 'File Word berhasil diunduh dan surat tersimpan di Riwayat.',
        details: missing.length > 0 ? missing : undefined,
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
    if (documentStatus === DOCUMENT_STATUS.TERCETAK) {
      window.print()
      return
    }

    const missing = getMissingNotaDinasFields(data)
    setBusy(true)
    setFeedback(null)
    try {
      await persistDocument(DOCUMENT_STATUS.TERCETAK)
      window.print()
      setFeedback({
        type: missing.length > 0 ? 'warning' : 'success',
        title: missing.length > 0 ? 'Surat tersimpan dengan data belum lengkap' : 'Dokumen siap dicetak',
        description:
          missing.length > 0
            ? 'Surat sudah masuk Riwayat dengan status Tercetak. Jika perlu melengkapi atau mengubah isinya, buat koreksi dari Riwayat.'
            : 'Dokumen tersimpan di Riwayat. Jika belum dicetak, kamu bisa mencetaknya kapan saja dari halaman Riwayat.',
        details: missing.length > 0 ? missing : undefined,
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
    if (documentStatus === DOCUMENT_STATUS.TERCETAK) {
      window.print()
      return
    }

    const missing = getMissingNotaDinasFields(data)
    if (missing.length > 0) {
      setFeedback({
        type: 'warning',
        title: 'Data belum lengkap',
        description: 'Isian yang kosong akan ditandai. Surat tetap bisa dicetak dan disimpan ke Riwayat:',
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
    issued: documentStatus === DOCUMENT_STATUS.TERCETAK,
    busy,
    feedback,
    closeFeedback: () => setFeedback(null),
    patch,
    setListItem,
    addListItem,
    removeListItem,
    moveListItem,
    setPetugasField,
    addPetugas,
    removePetugas,
    movePetugas,
    resetToBlank,
    handleSaveDraft,
    handleDownload,
    handlePrint,
  }
}
