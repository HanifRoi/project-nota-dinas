import { hintClass, inputClass, labelClass } from '../fieldStyles.js'

export function TextField({ label, value, onChange, hint, placeholder, disabled = false }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`${inputClass} disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500`}
      />
      {hint && <span className={hintClass}>{hint}</span>}
    </label>
  )
}
