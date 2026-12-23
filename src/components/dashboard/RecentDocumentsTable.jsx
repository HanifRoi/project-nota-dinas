import { useMemo, useState } from 'react'
import { ChevronDown, Eye, Trash2 } from 'lucide-react'
import { DOCUMENT_STATUS, formatTanggal } from '../../lib/documents.js'
import { Pagination } from './Pagination.jsx'
import { StatusBadge } from './StatusBadge.jsx'

const PAGE_SIZE = 5

const COLUMNS = [
  { key: 'nomor', label: 'Nomor Surat' },
  { key: 'tujuan', label: 'Tujuan' },
  { key: 'tanggal', label: 'Tanggal' },
  { key: 'status', label: 'Status Surat' },
]

export function RecentDocumentsTable({ documents, onView, onDelete }) {
  const [sort, setSort] = useState({ key: 'tanggal', direction: 'desc' })
  const [page, setPage] = useState(1)

  const sortedDocuments = useMemo(() => {
    const factor = sort.direction === 'asc' ? 1 : -1
    return [...documents].sort((a, b) => {
      const left = String(a[sort.key] ?? '')
      const right = String(b[sort.key] ?? '')
      return left.localeCompare(right, 'id') * factor
    })
  }, [documents, sort])

  const totalPages = Math.max(1, Math.ceil(sortedDocuments.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageDocuments = sortedDocuments.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleSort = (key) => {
    setPage(1)
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[26%]" />
            <col className="w-[23%]" />
            <col className="w-[16%]" />
            <col className="w-[17%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200">
              {COLUMNS.map((column) => {
                const isActive = sort.key === column.key
                return (
                  <th key={column.key} scope="col" className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className="inline-flex items-center gap-1 text-xs leading-4 font-semibold text-gray-950 transition-colors hover:text-slate-700"
                    >
                      {column.label}
                      <ChevronDown
                        className={[
                          'size-3 transition-transform',
                          isActive ? 'opacity-100' : 'opacity-40',
                          isActive && sort.direction === 'asc' ? 'rotate-180' : '',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </button>
                  </th>
                )
              })}
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {pageDocuments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2 py-10 text-center text-xs text-zinc-500">
                  Belum ada dokumen.
                </td>
              </tr>
            ) : (
              pageDocuments.map((doc) => (
                <tr key={doc.id} className="transition-colors hover:bg-neutral-50">
                  <td className="px-2 py-3 align-middle text-xs leading-4 break-words text-gray-950">
                    {doc.nomor}
                  </td>
                  <td className="px-2 py-3 align-middle text-xs leading-4 break-words text-gray-950">
                    {doc.tujuan || '—'}
                  </td>
                  <td className="px-2 py-3 align-middle text-xs leading-4 text-gray-950">
                    {formatTanggal(doc.tanggal)}
                  </td>
                  <td className="px-2 py-3 align-middle">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="px-2 py-3 align-middle">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView(doc)}
                        aria-label={`Lihat dokumen ${doc.nomor}`}
                        title="Lihat"
                        className="rounded-md p-1 text-indigo-500 transition-colors hover:bg-indigo-50"
                      >
                        <Eye className="size-4" aria-hidden="true" />
                      </button>
                      {doc.status === DOCUMENT_STATUS.DRAFT && (
                        <button
                          type="button"
                          onClick={() => onDelete(doc)}
                          aria-label={`Hapus draft ${doc.nomor}`}
                          title="Hapus draft"
                          className="rounded-md p-1 text-red-700 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {documents.length > 0 && (
        <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
