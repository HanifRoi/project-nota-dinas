import { useCallback, useState } from 'react'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { ActionFeedbackModal } from '../components/common/ActionFeedbackModal.jsx'
import { HistoryDocumentsTable } from '../components/history/HistoryDocumentsTable.jsx'
import { DocumentPreview } from '../components/preview/DocumentPreview.jsx'
import { normalizeFormData } from '../hooks/useNotaDinasForm.js'
import { useDocuments } from '../hooks/useDocuments.js'
import { DOCUMENT_STATUS } from '../lib/documents.js'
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
  const { documents, loading, error: documentsError } = useDocuments()
  const printedDocuments = documents.filter(
    (document) => document.status === DOCUMENT_STATUS.TERCETAK,
  )
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [printDocument, setPrintDocument] = useState(null)
  const [busyDocumentId, setBusyDocumentId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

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

  const closeFeedback = useCallback(() => setFeedback(null), [])
  const closePrintPreview = useCallback(() => setPrintDocument(null), [])

  return (
    <section>
      <div className="history-screen">
        <header className="max-w-xl">
          <h1 className="text-3xl leading-9 font-semibold text-gray-950">Riwayat Nota Dinas</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">
            Arsip seluruh nota dinas yang telah selesai dibuat, dicetak, atau diunduh.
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
