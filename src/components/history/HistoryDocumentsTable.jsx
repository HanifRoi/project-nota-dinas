import { useMemo, useState } from 'react'
import { ChevronDown, Download, Eye, FilePenLine, Printer, Search, Trash2 } from 'lucide-react'
import { Pagination } from '../dashboard/Pagination.jsx'
import { StatusBadge } from '../dashboard/StatusBadge.jsx'
import { formatTanggal } from '../../lib/documents.js'

const PAGE_SIZE = 5

const COLUMNS = [
  { key: 'nomor', label: 'Nomor Surat' },
  { key: 'perihal', label: 'Perihal' },
  { key: 'tujuan', label: 'Tujuan' },
  { key: 'createdAt', label: 'Tanggal Dibuat' },
  { key: 'status', label: 'Status' },
]

function getPerihal(document) {
  const perihal = typeof document.data?.hal === 'string' ? document.data.hal.trim() : ''
  return perihal || document.jenis || 'Nota Dinas'
}

function getCreatedDate(document) {
  return document.createdAt || document.updatedAt || document.tanggal || ''
}

function getSortValue(document, key) {
  if (key === 'perihal') return getPerihal(document)
  if (key === 'createdAt') return Date.parse(getCreatedDate(document)) || 0
  if (key === 'status') return document.archiveStatus ?? document.status
  return String(document[key] ?? '')
}

export function HistoryDocumentsTable({
  documents,
  onView,
  onDownloadWord,
  onPrintPdf,
  onCorrect,
  onDelete,
  busyDocumentId,
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'createdAt', direction: 'desc' })
  const [page, setPage] = useState(1)

  const visibleDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('id')
    const filtered = documents.filter((document) =>
      [
        document.nomor,
        getPerihal(document),
        document.tujuan,
        formatTanggal(getCreatedDate(document)),
        document.archiveStatus,
        document.cancellation?.reason,
        document.correctionReason,
        document.replacementCorrectionReason,
      ].some((value) => String(value ?? '').toLocaleLowerCase('id').includes(normalizedQuery)),
    )
    const factor = sort.direction === 'asc' ? 1 : -1

    return filtered.sort((left, right) => {
      const leftValue = getSortValue(left, sort.key)
      const rightValue = getSortValue(right, sort.key)
      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return (leftValue - rightValue) * factor
      }
      return String(leftValue).localeCompare(String(rightValue), 'id') * factor
    })
  }, [documents, query, sort])

  const totalPages = Math.ceil(visibleDocuments.length / PAGE_SIZE)
  const safePage = Math.min(page, Math.max(totalPages, 1))
  const pageDocuments = visibleDocuments.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleSort = (key) => {
    setPage(1)
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  return (
    <>
      <label className="relative block w-full max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-zinc-500"
          aria-hidden="true"
        />
        <span className="sr-only">Cari riwayat surat</span>
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          placeholder="Cari nomor surat, perihal, atau tujuan"
          className="w-full rounded-full border border-transparent bg-white py-3 pr-4 pl-11 text-sm text-gray-950 outline-none transition placeholder:text-zinc-500 focus:border-slate-400 focus:ring-2 focus:ring-slate-600/15"
        />
      </label>

      <section className="mt-5 rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg leading-7 font-semibold text-gray-950">Tabel Riwayat Surat</h2>
          <p className="text-xs text-zinc-500">{visibleDocuments.length} surat</p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table
            className="w-full min-w-[1250px] table-fixed border-collapse text-left"
            aria-label="Riwayat surat tercetak"
          >
            <colgroup>
              <col className="w-[16%]" />
              <col className="w-[17%]" />
              <col className="w-[16%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
              <col className="w-[25%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-zinc-200">
                {COLUMNS.map(({ key, label }) => {
                  const isActive = sort.key === key
                  return (
                    <th
                      key={key}
                      scope="col"
                      aria-sort={
                        isActive
                          ? sort.direction === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                      }
                      className="px-2 py-3"
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(key)}
                        className="inline-flex items-center gap-1 text-xs leading-4 font-semibold text-gray-950 transition-colors hover:text-slate-700"
                      >
                        {label}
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
                  <td colSpan={6} className="px-2 py-12 text-center">
                    <p className="text-sm font-medium text-gray-950">
                      {query.trim() ? 'Riwayat tidak ditemukan' : 'Belum ada riwayat surat'}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      {query.trim()
                        ? 'Coba kata kunci lain atau hapus pencarian.'
                        : 'Dokumen yang tersimpan di Riwayat akan muncul di sini.'}
                    </p>
                  </td>
                </tr>
              ) : (
                pageDocuments.map((document) => (
                  <tr
                    key={document.id}
                    className="border-b border-zinc-100 last:border-0 transition-colors hover:bg-neutral-50"
                  >
                    <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                      {document.nomor || '—'}
                    </td>
                    <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                      {getPerihal(document)}
                    </td>
                    <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                      {document.tujuan || '—'}
                    </td>
                    <td className="px-2 py-4 align-middle text-xs leading-5 text-gray-950">
                      {formatTanggal(getCreatedDate(document))}
                    </td>
                    <td className="px-2 py-4 align-middle">
                      <StatusBadge status={document.archiveStatus ?? document.status} />
                    </td>
                    <td className="px-2 py-4 align-middle">
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onView(document)}
                          aria-label={`Lihat dokumen ${document.nomor}`}
                          title="Lihat detail"
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-indigo-600 transition-colors hover:bg-indigo-50"
                        >
                          <Eye className="size-4" aria-hidden="true" />
                          <span className="text-[11px] font-medium">Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadWord(document)}
                          disabled={busyDocumentId === document.id}
                          aria-label={`Unduh Word ${document.nomor}`}
                          title="Unduh Word"
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-sky-800 transition-colors hover:bg-sky-50 disabled:cursor-wait disabled:opacity-50"
                        >
                          <Download className="size-4" aria-hidden="true" />
                          <span className="text-[11px] font-medium">Word</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPrintPdf(document)}
                          disabled={busyDocumentId === document.id}
                          aria-label={`Cetak atau simpan PDF ${document.nomor}`}
                          title="Cetak / Simpan PDF"
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-50"
                        >
                          <Printer className="size-4" aria-hidden="true" />
                          <span className="text-[11px] font-medium">PDF</span>
                        </button>
                        {document.archiveStatus === 'Tercetak' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onCorrect(document)}
                              disabled={
                                busyDocumentId === document.id ||
                                document.hasPendingCorrection ||
                                !document.data
                              }
                              aria-label={`Buat koreksi untuk ${document.nomor}`}
                              title={
                                document.hasPendingCorrection
                                  ? 'Draft koreksi sudah ada'
                                  : !document.data
                                    ? 'Data lengkap surat tidak tersedia'
                                    : 'Buat koreksi'
                              }
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-amber-700 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <FilePenLine className="size-4" aria-hidden="true" />
                              <span className="text-[11px] font-medium">Koreksi</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onDelete(document)}
                          disabled={busyDocumentId === document.id || !document.canDelete}
                          aria-label={`Hapus surat ${document.nomor}`}
                          title={
                            document.canDelete
                              ? 'Hapus permanen'
                              : 'Tidak dapat dihapus karena memiliki relasi koreksi atau pembatalan'
                          }
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          <span className="text-[11px] font-medium">Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {visibleDocuments.length > PAGE_SIZE && (
          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        )}
      </section>
    </>
  )
}
