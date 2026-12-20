// Created by: Abdulbosit
import { useId, type SelectHTMLAttributes } from 'react'
import s from './Select.module.css'

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  hint?: string
  options: { value: string; label: string }[]
}

export function Select({ label, hint, options, id, className, ...rest }: Props) {
  const auto = useId()
  const selectId = id ?? auto
  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <label className={`${s.label} t-caption muted`} htmlFor={selectId}>
        {label}
      </label>
      <select id={selectId} className={s.select} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className={`${s.hint} t-caption muted`}>{hint}</p>}
    </div>
  )
}
