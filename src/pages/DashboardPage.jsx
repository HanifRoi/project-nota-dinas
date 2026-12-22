import { useCallback, useState } from 'react'
import { FileText, Mail, Printer } from 'lucide-react'
import { DocumentDetailModal } from '../components/dashboard/DocumentDetailModal.jsx'
import { RecentDocumentsTable } from '../components/dashboard/RecentDocumentsTable.jsx'
import { StatCard } from '../components/dashboard/StatCard.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import { deleteDocument, getDocumentStats } from '../lib/documents.js'

export function DashboardPage() {
  const documents = useDocuments()
  const [selectedDocument, setSelectedDocument] = useState(null)
  const stats = getDocumentStats(documents)

  const closeDetail = useCallback(() => setSelectedDocument(null), [])

  const handleDelete = (doc) => {
    const confirmed = window.confirm(`Hapus dokumen dengan nomor ${doc.nomor}?`)
    if (!confirmed) return
    deleteDocument(doc.id)
    if (selectedDocument?.id === doc.id) setSelectedDocument(null)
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
        <h2 className="text-lg leading-7 font-semibold text-gray-950">Dokumen Terkini</h2>
        <div className="mt-2">
          <RecentDocumentsTable
            documents={documents}
            onView={setSelectedDocument}
            onDelete={handleDelete}
          />
        </div>
      </div>

      <DocumentDetailModal document={selectedDocument} onClose={closeDetail} />
    </section>
  )
}
