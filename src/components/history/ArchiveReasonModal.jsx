import { useEffect, useState } from 'react'
import { AlertTriangle, FilePenLine, X } from 'lucide-react'

export function ArchiveReasonModal({ action, busy, onClose, onSubmit }) {
  const [reason, setReason] = useState('')
  const isCorrection = action?.type === 'correction'
  const title = isCorrection ? 'Buat surat koreksi' : 'Batalkan surat'

  useEffect(() => {
    if (!action) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [action, busy, onClose])

  if (!action) return null

  const Icon = isCorrection ? FilePenLine : AlertTriangle
  const validReason = reason.trim().length >= 10

  const handleSubmit = (event) => {
    event.preventDefault()
    if (validReason && !busy) onSubmit(reason.trim())
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={() => !busy && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-action-title"
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${isCorrection ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-700'}`}>
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="archive-action-title" className="text-lg font-semibold text-gray-950">
              {title}
            </h2>
            <p className="mt-1 break-words text-sm font-medium text-zinc-700">
              {action.document.nomor}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-6 text-zinc-600">
          {isCorrection
            ? 'Surat asli tidak akan diubah. Salinan akan dibuka sebagai draft baru dan ditautkan ke surat ini. Setelah surat pengganti diterbitkan, riwayat akan menandai surat asli sebagai dikoreksi.'
            : 'Surat terbit tidak dihapus. Pembatalan akan dicatat permanen bersama alasan, dan surat tetap terlihat di riwayat.'}
        </p>

        <form className="mt-5" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-zinc-800">
            Alasan {isCorrection ? 'koreksi' : 'pembatalan'}
            <textarea
              autoFocus
              required
              minLength={10}
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={
                isCorrection
                  ? 'Jelaskan bagian yang perlu dikoreksi…'
                  : 'Jelaskan alasan surat dibatalkan…'
              }
              disabled={busy}
              className="w-full resize-y rounded-xl border border-zinc-300 px-3 py-2.5 text-sm font-normal text-gray-950 outline-none transition focus:border-sky-800 focus:ring-2 focus:ring-sky-800/15 disabled:bg-zinc-50"
            />
          </label>
          <p className="mt-1 text-xs text-zinc-500">Minimal 10 karakter. Alasan akan tersimpan sebagai catatan arsip.</p>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={!validReason || busy}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${isCorrection ? 'bg-sky-900 hover:bg-sky-800' : 'bg-red-700 hover:bg-red-800'}`}
            >
              {busy
                ? 'Menyimpan…'
                : isCorrection
                  ? 'Buat Draft Koreksi'
                  : 'Catat Pembatalan'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
