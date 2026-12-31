// Created by: Abdulbosit
import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react'
import s from './Input.module.css'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  hint?: ReactNode
  error?: string
}

/** Ko'p qatorli maydon: ko'rinishi va xatosi Input bilan bir xil. */
export function TextArea({ label, hint, error, id, className, ...rest }: Props) {
  const auto = useId()
  const areaId = id ?? auto
  return (
    <div className={[s.field, className].filter(Boolean).join(' ')}>
      <span className={s.head}>
        <label className="t-caption muted" htmlFor={areaId}>
          {label}
        </label>
        {hint}
      </span>
      <textarea
        id={areaId}
        className={`${s.input} ${s.area}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${areaId}-err` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${areaId}-err`} className={`${s.error} t-caption`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
