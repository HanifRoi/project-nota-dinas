import { Eye, Trash2 } from 'lucide-react'
import { DOCUMENT_STATUS, formatTanggal } from '../../lib/documents.js'
import { StatusBadge } from './StatusBadge.jsx'

export function RecentDocumentsTable({ documents, onView, onDelete }) {
  const recentDocuments = [...documents]
    .sort(
      (left, right) =>
        Date.parse(right.createdAt ?? right.updatedAt ?? '') -
        Date.parse(left.createdAt ?? left.updatedAt ?? ''),
    )
    .slice(0, 5)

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
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Nomor Surat
              </th>
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Tujuan
              </th>
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Tanggal
              </th>
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Status Surat
              </th>
              <th scope="col" className="px-2 py-3 text-xs leading-4 font-semibold text-gray-950">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {recentDocuments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2 py-10 text-center text-xs text-zinc-500">
                  Belum ada dokumen.
                </td>
              </tr>
            ) : (
              recentDocuments.map((doc) => (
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
                    <StatusBadge status={doc.archiveStatus ?? doc.status} />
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
    </div>
  )
}
