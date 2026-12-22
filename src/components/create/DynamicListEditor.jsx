import { ChevronDown, ChevronUp, Plus, X } from 'lucide-react'
import { inputClass } from './fieldStyles.js'

const iconButtonClass =
  'flex size-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-35'

export function DynamicListEditor({
  items,
  onChange,
  onAdd,
  onMove,
  onRemove,
  addLabel,
  placeholder,
  multiline = false,
}) {
  return (
    <div>
      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          <div className="flex items-start gap-2" key={index}>
            <span className="w-5 pt-2 text-right text-xs text-zinc-500">{index + 1}.</span>
            {multiline ? (
              <textarea
                rows={Math.max(1, item.split('\n').length)}
                value={item}
                placeholder={placeholder}
                onChange={(event) => onChange(index, event.target.value)}
                className={`${inputClass} min-w-0 flex-1`}
              />
            ) : (
              <input
                type="text"
                value={item}
                placeholder={placeholder}
                onChange={(event) => onChange(index, event.target.value)}
                className={`${inputClass} min-w-0 flex-1`}
              />
            )}
            <div className="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                title="Naik"
                aria-label={`Naikkan baris ${index + 1}`}
                disabled={index === 0}
                onClick={() => onMove(index, -1)}
                className={iconButtonClass}
              >
                <ChevronUp className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Turun"
                aria-label={`Turunkan baris ${index + 1}`}
                disabled={index === items.length - 1}
                onClick={() => onMove(index, 1)}
                className={iconButtonClass}
              >
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Hapus"
                aria-label={`Hapus baris ${index + 1}`}
                onClick={() => onRemove(index)}
                className={`${iconButtonClass} text-red-600 hover:border-red-200 hover:bg-red-50`}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
      >
        <Plus className="size-4" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  )
}
