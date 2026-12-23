import { DOCUMENT_STATUS } from '../../lib/documents.js'

const STATUS_STYLES = {
  [DOCUMENT_STATUS.TERCETAK]: 'bg-emerald-700/20 text-emerald-700 ring-emerald-700',
  [DOCUMENT_STATUS.DRAFT]: 'bg-amber-500/20 text-amber-500 ring-amber-500',
  [DOCUMENT_STATUS.ERROR]: 'bg-red-700/20 text-red-700 ring-red-700',
  'Dikoreksi': 'bg-blue-700/15 text-blue-800 ring-blue-700',
  'Dibatalkan': 'bg-red-700/15 text-red-800 ring-red-700',
  'Koreksi diproses': 'bg-amber-500/20 text-amber-700 ring-amber-500',
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] ?? 'bg-zinc-500/20 text-zinc-600 ring-zinc-500'
  const label = status === DOCUMENT_STATUS.TERCETAK ? 'Diarsipkan' : status

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg px-3 py-1 text-xs leading-4 font-normal ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  )
}
