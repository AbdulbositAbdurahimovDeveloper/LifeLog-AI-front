// Created by: Abdulbosit
import type { ClipboardEvent, Ref, SyntheticEvent } from 'react'
import s from './CodeField.module.css'

const LENGTH = 6

const digits = (raw: string): string => raw.replace(/\D/g, '').slice(0, LENGTH)

type Props = {
  value: string
  onChange: (code: string) => void
  /** Oxirgi raqam yozilganda */
  onComplete: (code: string) => void
  disabled: boolean
  invalid: boolean
  describedBy: string
  ref: Ref<HTMLInputElement>
}

/** Ko'rinishda 6 katak, aslida bitta maydon: nusxa qo'yish va klaviatura taklif qilgan kod o'zi ishlaydi. */
export function CodeField({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
  describedBy,
  ref,
}: Props) {
  const change = (raw: string) => {
    const code = digits(raw)
    onChange(code)
    if (code.length === LENGTH) onComplete(code)
  }

  // To'liq kod qo'yilsa, oldin yozilgan raqamlar o'rniga tushadi
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const code = digits(e.clipboardData.getData('text'))
    if (code.length < LENGTH) return
    e.preventDefault()
    change(code)
  }

  // Kursor ko'rinmaydi: doim oxirgi raqamdan keyin tursin
  const keepCaretAtEnd = (e: SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const end = el.value.length
    if (el.selectionStart === el.selectionEnd && el.selectionStart !== end)
      el.setSelectionRange(end, end)
  }

  return (
    <div className={s.field}>
      <div className={s.cells} aria-hidden>
        {Array.from({ length: LENGTH }, (_, i) => (
          <span
            key={i}
            className={`${s.cell} t-title num`}
            data-active={i === Math.min(value.length, LENGTH - 1) || undefined}
            data-invalid={invalid || undefined}
            data-disabled={disabled || undefined}
          >
            {value[i]}
          </span>
        ))}
      </div>
      <input
        ref={ref}
        className={s.input}
        value={value}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="6 xonali kod"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onChange={(e) => change(e.target.value)}
        onPaste={onPaste}
        onSelect={keepCaretAtEnd}
      />
    </div>
  )
}
