import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { DraftDocumentsTable } from '../components/draft/DraftDocumentsTable.jsx'
import { ReferenceIcon } from '../components/common/ReferenceIcon.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import { deleteDocument, DOCUMENT_STATUS } from '../lib/documents.js'

export function DraftPage() {
  const documents = useDocuments()
  const drafts = documents.filter((document) => document.status === DOCUMENT_STATUS.DRAFT)
  const [selectedDocument, setSelectedDocument] = useState(null)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const handleDelete = (document) => {
    const confirmed = window.confirm(`Hapus draft dengan nomor ${document.nomor}?`)
    if (!confirmed) return
    deleteDocument(document.id)
    if (selectedDocument?.id === document.id) setSelectedDocument(null)
  }

  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-xl">
          <h1 className="text-3xl leading-9 font-semibold text-gray-950">Draft Nota Dinas</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">
            Lanjutkan penyusunan nota dinas yang tersimpan sebelum dicetak atau diunduh.
          </p>
        </div>
        <Link
          to="/buat-surat"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Buat Surat Baru
          <ReferenceIcon className="size-4" name="create" />
        </Link>
      </header>

      <div className="mt-6">
        <DraftDocumentsTable
          documents={drafts}
          onView={setSelectedDocument}
          onDelete={handleDelete}
        />
      </div>

      <DocumentDetailModal document={selectedDocument} onClose={closeDetail} />
    </section>
  )
}
