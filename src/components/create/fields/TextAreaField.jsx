import { hintClass, inputClass, labelClass } from '../fieldStyles.js'

export function TextAreaField({ label, value, onChange, hint, placeholder, rows = 3 }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${inputClass} resize-y`}
      />
      {hint && <span className={hintClass}>{hint}</span>}
    </label>
  )
}
