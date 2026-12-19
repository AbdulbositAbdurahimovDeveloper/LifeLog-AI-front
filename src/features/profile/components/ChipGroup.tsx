// Created by: Abdulbosit
import { Chip } from '@/shared/ui'
import s from './ChipGroup.module.css'

type Props<T extends string> = {
  label: string
  options: Record<T, string>
  value: T | undefined
  onChange: (v: T) => void
  error?: string
}

export function ChipGroup<T extends string>({ label, options, value, onChange, error }: Props<T>) {
  return (
    <fieldset className={s.group}>
      <legend className={`${s.legend} t-caption muted`}>{label}</legend>
      <div className="cluster">
        {(Object.keys(options) as T[]).map((k) => (
          <Chip key={k} selected={value === k} onClick={() => onChange(k)}>
            {options[k]}
          </Chip>
        ))}
      </div>
      {error && (
        <p role="alert" className={`${s.error} t-caption error-text`}>
          {error}
        </p>
      )}
    </fieldset>
  )
}
