import { useCallback, useState } from 'react'
import { FileText, Mail, Printer } from 'lucide-react'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { RecentDocumentsTable } from '../components/dashboard/RecentDocumentsTable.jsx'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import {
  deleteDocument,
  DOCUMENT_STATUS,
  getDocumentStats,
  withArchiveStatus,
} from '../lib/documents.js'

export function DashboardPage() {
  const { documents, cancellations, loading, error: documentsError } = useDocuments()
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [actionError, setActionError] = useState(null)
  const stats = getDocumentStats(documents)
  const recentDocuments = withArchiveStatus(documents, cancellations)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const handleDelete = async (doc) => {
    if (doc.status !== DOCUMENT_STATUS.DRAFT) return
    const confirmed = window.confirm(`Hapus dokumen dengan nomor ${doc.nomor}?`)
    if (!confirmed) return
    setActionError(null)
    try {
      await deleteDocument(doc.id)
      if (selectedDocument?.id === doc.id) setSelectedDocument(null)
    } catch (deleteError) {
      setActionError(deleteError instanceof Error ? deleteError.message : String(deleteError))
    }
  }

  return (
    <section>
      <header>
        <h1 className="max-w-96 text-3xl leading-9 font-semibold text-gray-950">
          Selamat Datang di Portal Surat Dinas 👋
        </h1>
        <p className="mt-3 text-base leading-6 font-normal text-zinc-700">
          Kelola, buat, dan pantau status nota dinas Anda dengan mudah hari ini.
        </p>
      </header>

      <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 xl:gap-12">
        <StatCard
          icon={Printer}
          iconClassName="bg-green-700/10 text-green-700"
          value={`${stats.tercetak} Surat`}
          label="Surat Yang Tercetak"
        />
        <StatCard
          icon={FileText}
          iconClassName="bg-amber-400/10 text-amber-500"
          value={`${stats.draft} Surat`}
          label="Surat Berada di Draft"
        />
        <StatCard
          icon={Mail}
          iconClassName="bg-blue-400/10 text-blue-400"
          value={stats.latestNomor}
          label="Nomor Surat Terakhir"
        />
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg leading-7 font-semibold text-gray-950">Dokumen Terkini</h2>
          <span className="text-xs text-zinc-500">5 terbaru</span>
        </div>
        {(documentsError || actionError) && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Gagal memproses dokumen: {actionError ?? documentsError}
          </p>
        )}
        <div className="mt-2">
          {loading ? (
            <p className="py-8 text-center text-sm text-zinc-500">Memuat dokumen…</p>
          ) : documentsError ? null : (
            <RecentDocumentsTable
              documents={recentDocuments}
              onView={setSelectedDocument}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>

      <DocumentDetailModal document={selectedDocument} onClose={closeDetail} />
    </section>
  )
}
