import { hintClass, inputClass, labelClass } from '../fieldStyles.js'

export function SelectField({ label, value, options, onChange, hint }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {hint && <span className={hintClass}>{hint}</span>}
    </label>
  )
}
