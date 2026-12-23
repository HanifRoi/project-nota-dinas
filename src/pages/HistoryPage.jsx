import { useCallback, useState } from 'react'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { HistoryDocumentsTable } from '../components/history/HistoryDocumentsTable.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import { deleteDocument, DOCUMENT_STATUS } from '../lib/documents.js'

export function HistoryPage() {
  const { documents, loading, error: documentsError } = useDocuments()
  const printedDocuments = documents.filter(
    (document) => document.status === DOCUMENT_STATUS.TERCETAK,
  )
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [actionError, setActionError] = useState(null)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const handleDelete = async (document) => {
    const confirmed = window.confirm(`Hapus dokumen dengan nomor ${document.nomor}?`)
    if (!confirmed) return
    setActionError(null)
    try {
      await deleteDocument(document.id)
      if (selectedDocument?.id === document.id) setSelectedDocument(null)
    } catch (deleteError) {
      setActionError(deleteError instanceof Error ? deleteError.message : String(deleteError))
    }
  }

  return (
    <section>
      <header className="max-w-xl">
        <h1 className="text-3xl leading-9 font-semibold text-gray-950">Riwayat Nota Dinas</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">
          Arsip seluruh nota dinas yang telah selesai dibuat, dicetak, atau diunduh.
        </p>
      </header>

      <div className="mt-6">
        {(documentsError || actionError) && (
          <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Gagal memproses dokumen: {actionError ?? documentsError}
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
            onDelete={handleDelete}
          />
        )}
      </div>

      <DocumentDetailModal document={selectedDocument} onClose={closeDetail} />
    </section>
  )
}
