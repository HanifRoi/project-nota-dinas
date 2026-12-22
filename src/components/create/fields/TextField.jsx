import { hintClass, inputClass, labelClass } from '../fieldStyles.js'

export function TextField({ label, value, onChange, hint, placeholder }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
      {hint && <span className={hintClass}>{hint}</span>}
    </label>
  )
}
