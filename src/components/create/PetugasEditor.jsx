import { PETUGAS_LABELS } from '../../lib/defaults.js'
import { inputClass } from './fieldStyles.js'

export function PetugasEditor({ petugas, onChange }) {
  return (
    <div className="flex flex-col gap-2.5">
      {PETUGAS_LABELS.map((label, index) => {
        const value = petugas[index] ?? ''
        return (
          <label
            key={label}
            className="grid grid-cols-[minmax(0,170px)_minmax(0,1fr)] items-start gap-2"
          >
            <span className="pt-2 text-xs leading-4 text-zinc-700">
              <span className="inline-block w-5 text-zinc-400">{index + 1}</span>
              {label}
            </span>
            <textarea
              rows={Math.max(1, value.split('\n').length)}
              value={value}
              onChange={(event) => onChange(index, event.target.value)}
              placeholder="Nama petugas"
              className={`${inputClass} min-w-0 resize-y`}
            />
          </label>
        )
      })}
    </div>
  )
}
