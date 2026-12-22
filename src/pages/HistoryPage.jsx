import { useCallback, useState } from 'react'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { HistoryDocumentsTable } from '../components/history/HistoryDocumentsTable.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import { deleteDocument, DOCUMENT_STATUS } from '../lib/documents.js'

export function HistoryPage() {
  const documents = useDocuments()
  const printedDocuments = documents.filter(
    (document) => document.status === DOCUMENT_STATUS.TERCETAK,
  )
  const [selectedDocument, setSelectedDocument] = useState(null)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const handleDelete = (document) => {
    const confirmed = window.confirm(`Hapus dokumen dengan nomor ${document.nomor}?`)
    if (!confirmed) return
    deleteDocument(document.id)
    if (selectedDocument?.id === document.id) setSelectedDocument(null)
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
        <HistoryDocumentsTable
          documents={printedDocuments}
          onView={setSelectedDocument}
          onDelete={handleDelete}
        />
      </div>

      <DocumentDetailModal document={selectedDocument} onClose={closeDetail} />
    </section>
  )
}
