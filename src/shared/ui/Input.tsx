// Created by: Abdulbosit
import { useId, type InputHTMLAttributes, type Ref } from 'react'
import s from './Input.module.css'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function Input({ label, error, id, ref, className, ...rest }: Props) {
  const auto = useId()
  const inputId = id ?? auto
  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <label className={`${s.label} t-caption muted`} htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        ref={ref}
        className={s.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${inputId}-err`} className={`${s.error} t-caption`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
