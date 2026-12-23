import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { ActionFeedbackModal } from '../components/common/ActionFeedbackModal.jsx'
import { ArchiveReasonModal } from '../components/history/ArchiveReasonModal.jsx'
import { HistoryDocumentsTable } from '../components/history/HistoryDocumentsTable.jsx'
import { DocumentPreview } from '../components/preview/DocumentPreview.jsx'
import { normalizeFormData } from '../hooks/useNotaDinasForm.js'
import { useDocuments } from '../hooks/useDocuments.js'
import { cancelDocument, createDocumentId, DOCUMENT_STATUS, saveDocument } from '../lib/documents.js'
import { downloadBytes, generateDocx, suggestFilename } from '../lib/merge.js'

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

function HistoryPrintPreview({ document, onClose }) {
  const data = normalizeFormData(document?.data)

  const printDocument = () => {
    window.print()
    onClose()
  }

  return (
    <div className="history-print-only fixed inset-0 z-[60] overflow-y-auto bg-gray-950/45 p-4 backdrop-blur-[2px]">
      <section className="history-print-card mx-auto max-w-[900px] rounded-3xl bg-white p-5 shadow-2xl">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-600">
            Pratinjau {document.nomor}. Dialog cetak bisa digunakan untuk mencetak atau memilih Save as PDF.
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={printDocument}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Cetak / Simpan PDF
            </button>
          </div>
        </div>
        <div className="preview-card rounded-3xl bg-white p-4">
          <div className="preview-stage rounded-2xl bg-neutral-100 p-3">
            <DocumentPreview data={data} />
          </div>
        </div>
      </section>
    </div>
  )
}

export function HistoryPage() {
  const { documents, cancellations, loading, error: documentsError, refresh } = useDocuments()
  const navigate = useNavigate()
  const [archiveAction, setArchiveAction] = useState(null)
  const [archiveBusy, setArchiveBusy] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [printDocument, setPrintDocument] = useState(null)
  const [busyDocumentId, setBusyDocumentId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const printedDocuments = useMemo(() => {
    const cancellationByDocumentId = new Map(
      cancellations.map((cancellation) => [cancellation.documentId, cancellation]),
    )
    const correctedDocumentIds = new Set(
      documents
        .filter(
          (document) =>
            document.status === DOCUMENT_STATUS.TERCETAK && document.correctionOfId,
        )
        .map((document) => document.correctionOfId),
    )
    const draftCorrectionIds = new Set(
      documents
        .filter(
          (document) =>
            document.status === DOCUMENT_STATUS.DRAFT && document.correctionOfId,
        )
        .map((document) => document.correctionOfId),
    )

    return documents
      .filter((document) => document.status === DOCUMENT_STATUS.TERCETAK)
      .map((document) => {
        const cancellation = cancellationByDocumentId.get(document.id)
        const archiveStatus = cancellation
          ? 'Dibatalkan'
          : correctedDocumentIds.has(document.id)
            ? 'Dikoreksi'
            : draftCorrectionIds.has(document.id)
              ? 'Koreksi diproses'
              : DOCUMENT_STATUS.TERCETAK
        const originalDocument = documents.find(
          (item) => item.id === document.correctionOfId,
        )
        const correctionDocument = documents.find(
          (item) =>
            item.correctionOfId === document.id &&
            item.status === DOCUMENT_STATUS.TERCETAK,
        )

        return {
          ...document,
          archiveStatus,
          cancellation,
          correctionOfNumber: originalDocument?.nomor ?? null,
          correctedByNumber: correctionDocument?.nomor ?? null,
          replacementCorrectionReason: correctionDocument?.correctionReason ?? null,
          hasPendingCorrection: draftCorrectionIds.has(document.id),
        }
      })
  }, [documents, cancellations])

  const handleDownloadWord = async (document) => {
    if (!document.data || typeof document.data !== 'object') {
      setFeedback({
        type: 'error',
        title: 'Data dokumen tidak tersedia',
        description: 'Dokumen ini hanya memiliki data ringkasan sehingga file Word tidak dapat dibuat ulang.',
        confirmLabel: 'Tutup',
      })
      return
    }

    setBusyDocumentId(document.id)
    setFeedback(null)
    try {
      const data = normalizeFormData(document.data)
      const bytes = await generateDocx(data)
      downloadBytes(bytes, `${suggestFilename(data)}.docx`, DOCX_MIME)
    } catch (exportError) {
      setFeedback({
        type: 'error',
        title: 'Word gagal diunduh',
        description: exportError instanceof Error ? exportError.message : String(exportError),
        confirmLabel: 'Tutup',
      })
    } finally {
      setBusyDocumentId(null)
    }
  }

  const handlePrintPdf = (document) => {
    if (!document.data || typeof document.data !== 'object') {
      setFeedback({
        type: 'error',
        title: 'Data dokumen tidak tersedia',
        description: 'Dokumen ini hanya memiliki data ringkasan sehingga pratinjau cetak tidak dapat dibuat.',
        confirmLabel: 'Tutup',
      })
      return
    }
    setPrintDocument(document)
  }

  const handleArchiveAction = async (reason) => {
    if (!archiveAction) return
    const { type, document } = archiveAction
    if (type === 'correction' && (!document.data || typeof document.data !== 'object')) {
      setArchiveAction(null)
      setFeedback({
        type: 'error',
        title: 'Data dokumen tidak tersedia',
        description: 'Data lengkap surat ini tidak ada, jadi draft koreksi tidak bisa dibuat dari arsipnya.',
        confirmLabel: 'Tutup',
      })
      return
    }

    setArchiveBusy(true)
    setBusyDocumentId(document.id)
    setFeedback(null)

    try {
      if (type === 'cancel') {
        await cancelDocument(document.id, reason)
        await refresh()
        setArchiveAction(null)
        setFeedback({
          type: 'success',
          title: 'Pembatalan tercatat',
          description: `Surat ${document.nomor} tetap berada di riwayat dengan alasan pembatalan.`,
          confirmLabel: 'Selesai',
        })
      } else {
        const correctionData = normalizeFormData(document.data)
        correctionData.nomor = ''
        const saved = await saveDocument({
          id: createDocumentId(),
          nomor: '',
          jenis: document.jenis || 'Nota Dinas',
          tujuan: document.tujuan || '',
          tanggal: document.tanggal,
          status: DOCUMENT_STATUS.DRAFT,
          data: correctionData,
          correctionOfId: document.id,
          correctionReason: reason,
        })
        await refresh()
        setArchiveAction(null)
        navigate(`/buat-surat?doc=${encodeURIComponent(saved.id)}`)
      }
    } catch (actionError) {
      setArchiveAction(null)
      setFeedback({
        type: 'error',
        title: type === 'cancel' ? 'Pembatalan gagal dicatat' : 'Draft koreksi gagal dibuat',
        description: actionError instanceof Error ? actionError.message : String(actionError),
        confirmLabel: 'Tutup',
      })
    } finally {
      setArchiveBusy(false)
      setBusyDocumentId(null)
    }
  }

  const closeFeedback = useCallback(() => setFeedback(null), [])
  const closePrintPreview = useCallback(() => setPrintDocument(null), [])

  return (
    <section>
      <div className="history-screen">
        <header className="max-w-xl">
          <h1 className="text-3xl leading-9 font-semibold text-gray-950">Riwayat Nota Dinas</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">
            Surat terbit disimpan sebagai arsip tetap. Koreksi dibuat sebagai draft baru yang tertaut,
            sedangkan pembatalan dicatat bersama alasannya.
          </p>
        </header>

        <div className="mt-6">
          {documentsError && (
            <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Gagal memproses dokumen: {documentsError}
            </p>
          )}
          {loading ? (
            <p className="rounded-3xl bg-white p-8 text-center text-sm text-zinc-500">
              Memuat riwayat…
            </p>
          ) : documentsError ? null : (
            <HistoryDocumentsTable
              documents={printedDocuments}
              onView={setSelectedDocument}
              onDownloadWord={handleDownloadWord}
              onPrintPdf={handlePrintPdf}
              onCorrect={(document) => setArchiveAction({ type: 'correction', document })}
              onCancel={(document) => setArchiveAction({ type: 'cancel', document })}
              busyDocumentId={busyDocumentId}
            />
          )}
        </div>

        <DocumentDetailModal
          document={selectedDocument}
          onClose={closeDetail}
          showEditAction={false}
        />
        <ActionFeedbackModal feedback={feedback} onClose={closeFeedback} />
        <ArchiveReasonModal
          key={archiveAction ? `${archiveAction.type}-${archiveAction.document.id}` : 'closed'}
          action={archiveAction}
          busy={archiveBusy}
          onClose={() => setArchiveAction(null)}
          onSubmit={handleArchiveAction}
        />
      </div>
      {printDocument && (
        <HistoryPrintPreview
          document={printDocument}
          onClose={closePrintPreview}
        />
      )}
    </section>
  )
}
