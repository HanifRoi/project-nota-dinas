import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, X } from 'lucide-react'
import { DOCUMENT_STATUS, formatTanggal } from '../../lib/documents.js'
import { StatusBadge } from './StatusBadge.jsx'

export function DocumentDetailModal({ document, onClose, showEditAction }) {
  useEffect(() => {
    if (!document) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [document, onClose])

  if (!document) return null
  const canContinueDraft =
    showEditAction ?? document.status === DOCUMENT_STATUS.DRAFT

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-detail-title"
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="document-detail-title" className="text-lg leading-7 font-semibold text-gray-950">
              Detail Dokumen
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">{document.jenis || 'Nota Dinas'}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail dokumen"
            className="rounded-lg p-1 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-gray-950"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-5 flex flex-col gap-3 text-sm">
          <div>
            <dt className="text-xs text-zinc-500">Nomor Surat</dt>
            <dd className="font-medium break-words text-gray-950">{document.nomor || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500">Tujuan</dt>
            <dd className="font-medium break-words text-gray-950">{document.tujuan || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500">Tanggal</dt>
            <dd className="font-medium text-gray-950">{formatTanggal(document.tanggal)}</dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-500">Status Surat</dt>
            <dd className="mt-1">
              <StatusBadge status={document.archiveStatus ?? document.status} />
            </dd>
          </div>
          {document.cancellation?.reason && (
            <div>
              <dt className="text-xs text-zinc-500">Alasan Pembatalan</dt>
              <dd className="font-medium break-words text-gray-950">
                {document.cancellation.reason}
              </dd>
              <p className="mt-1 text-xs leading-5 text-zinc-500">
                Catatan pembatalan ini hanya tersimpan di SiNadi; tidak mengubah status di
                SIKD/SRIKANDI.
              </p>
            </div>
          )}
          {document.cancellation?.createdAt && (
            <div>
              <dt className="text-xs text-zinc-500">Tanggal Pembatalan</dt>
              <dd className="font-medium text-gray-950">
                {formatTanggal(document.cancellation.createdAt)}
              </dd>
            </div>
          )}
          {document.correctedByNumber && (
            <div>
              <dt className="text-xs text-zinc-500">Dikoreksi oleh Surat</dt>
              <dd className="font-medium break-words text-gray-950">
                {document.correctedByNumber}
              </dd>
            </div>
          )}
          {document.replacementCorrectionReason && (
            <div>
              <dt className="text-xs text-zinc-500">Alasan Koreksi</dt>
              <dd className="font-medium break-words text-gray-950">
                {document.replacementCorrectionReason}
              </dd>
            </div>
          )}
          {document.correctionOfNumber && (
            <div>
              <dt className="text-xs text-zinc-500">Mengoreksi Surat</dt>
              <dd className="font-medium break-words text-gray-950">
                {document.correctionOfNumber}
              </dd>
            </div>
          )}
          {document.correctionReason && (
            <div>
              <dt className="text-xs text-zinc-500">Alasan Koreksi Surat Ini</dt>
              <dd className="font-medium break-words text-gray-950">
                {document.correctionReason}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            Tutup
          </button>
          {canContinueDraft && (
            <Link
              to={`/buat-surat?doc=${encodeURIComponent(document.id)}`}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-900"
            >
              Lanjutkan Draft
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
