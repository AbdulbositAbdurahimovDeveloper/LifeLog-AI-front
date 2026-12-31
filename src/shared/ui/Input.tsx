// Created by: Abdulbosit
import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import s from './Input.module.css'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  /** Yorliq qatorining o'ng tomoni, masalan belgilar soni */
  hint?: ReactNode
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function Input({ label, hint, error, id, ref, className, ...rest }: Props) {
  const auto = useId()
  const inputId = id ?? auto
  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <span className={s.head}>
        <label className="t-caption muted" htmlFor={inputId}>
          {label}
        </label>
        {hint}
      </span>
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
