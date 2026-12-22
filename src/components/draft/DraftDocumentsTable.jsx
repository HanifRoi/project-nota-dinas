import { useMemo, useState } from 'react'
import { ChevronDown, Eye, Pencil, Search, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatTanggal } from '../../lib/documents.js'
import { getDraftPerihal, getDraftUpdatedAt, isDraftComplete } from '../../lib/drafts.js'
import { Pagination } from '../dashboard/Pagination.jsx'

const PAGE_SIZE = 5

const COLUMNS = [
  { key: 'perihal', label: 'Perihal' },
  { key: 'nomor', label: 'Nomor Surat' },
  { key: 'tujuan', label: 'Tujuan' },
  { key: 'updatedAt', label: 'Terakhir Diubah' },
  { key: 'completeness', label: 'Kelengkapan' },
]

function getSortValue(document, key) {
  if (key === 'perihal') return getDraftPerihal(document)
  if (key === 'nomor') return document.nomor || ''
  if (key === 'tujuan') return document.tujuan || ''
  if (key === 'updatedAt') return Date.parse(getDraftUpdatedAt(document)) || 0
  return Number(isDraftComplete(document))
}

export function DraftDocumentsTable({ documents, onView, onDelete }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'updatedAt', direction: 'desc' })
  const [page, setPage] = useState(1)

  const visibleDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('id')
    const filtered = documents.filter((document) => {
      if (!normalizedQuery) return true
      return [
        document.nomor,
        document.tujuan,
        getDraftPerihal(document),
      ].some((value) => String(value ?? '').toLocaleLowerCase('id').includes(normalizedQuery))
    })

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
        <span className="sr-only">Cari draft</span>
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          placeholder="Cari nomor, perihal, atau tujuan"
          className="w-full rounded-full border border-transparent bg-white py-3 pr-4 pl-11 text-sm text-gray-950 outline-none transition placeholder:text-zinc-500 focus:border-slate-400 focus:ring-2 focus:ring-slate-600/15"
        />
      </label>

      <section className="mt-5 rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg leading-7 font-semibold text-gray-950">
            Daftar Draft Saat Ini
          </h2>
          <p className="text-xs text-zinc-500">{visibleDocuments.length} draft</p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table
            className="w-full min-w-[920px] table-fixed border-collapse text-left"
            aria-label="Daftar draft nota dinas"
          >
            <colgroup>
              <col className="w-[20%]" />
              <col className="w-[21%]" />
              <col className="w-[19%]" />
              <col className="w-[17%]" />
              <col className="w-[14%]" />
              <col className="w-[9%]" />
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
                      {query.trim() ? 'Draft tidak ditemukan' : 'Belum ada draft'}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      {query.trim()
                        ? 'Coba kata kunci lain atau hapus pencarian.'
                        : 'Draft yang disimpan akan muncul di halaman ini.'}
                    </p>
                  </td>
                </tr>
              ) : (
                pageDocuments.map((document) => {
                  const complete = isDraftComplete(document)
                  return (
                    <tr key={document.id} className="border-b border-zinc-100 last:border-0 hover:bg-neutral-50">
                      <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                        {getDraftPerihal(document)}
                      </td>
                      <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                        {document.nomor || '—'}
                      </td>
                      <td className="px-2 py-4 align-middle text-xs leading-5 break-words text-gray-950">
                        {document.tujuan || '—'}
                      </td>
                      <td className="px-2 py-4 align-middle text-xs leading-5 text-gray-950">
                        {formatTanggal(getDraftUpdatedAt(document))}
                      </td>
                      <td className="px-2 py-4 align-middle">
                        <span
                          className={[
                            'inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] leading-4 ring-1 ring-inset',
                            complete
                              ? 'bg-emerald-700/10 text-emerald-700 ring-emerald-700/40'
                              : 'bg-amber-500/10 text-amber-700 ring-amber-500/50',
                          ].join(' ')}
                        >
                          {complete ? 'Siap Cetak' : 'Belum Lengkap'}
                        </span>
                      </td>
                      <td className="px-2 py-4 align-middle">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onView(document)}
                            aria-label={`Lihat draft ${getDraftPerihal(document)}`}
                            title="Lihat detail"
                            className="rounded-md p-1 text-indigo-500 transition-colors hover:bg-indigo-50"
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </button>
                          <Link
                            to={`/buat-surat?doc=${encodeURIComponent(document.id)}`}
                            aria-label={`Edit draft ${getDraftPerihal(document)}`}
                            title="Edit draft"
                            className="rounded-md p-1 text-emerald-700 transition-colors hover:bg-emerald-50"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onDelete(document)}
                            aria-label={`Hapus draft ${getDraftPerihal(document)}`}
                            title="Hapus draft"
                            className="rounded-md p-1 text-red-700 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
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
