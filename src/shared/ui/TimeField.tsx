// Created by: Abdulbosit
import { ChevronDown, ChevronUp } from 'lucide-react'
import s from './TimeField.module.css'

type Props = { label: string; value: string; onChange: (value: string) => void }

const pad = (n: number) => String(n).padStart(2, '0')
const STEP = 5

/** Soat:daqiqa tanlagich. Brauzerning o'z g'ildiragi o'rniga ilova uslubidagi tugmalar. */
export function TimeField({ label, value, onChange }: Props) {
  const parts = value.split(':').map((x) => Number.parseInt(x, 10) || 0)
  const h = parts[0] ?? 0
  const m = parts[1] ?? 0
  const set = (hour: number, minute: number) =>
    onChange(`${pad((hour + 24) % 24)}:${pad((minute + 60) % 60)}`)

  const column = (name: string, text: number, up: () => void, down: () => void) => (
    <div className={s.col}>
      <button type="button" className={s.step} onClick={up} aria-label={`${name} ko'proq`}>
        <ChevronUp size={20} aria-hidden />
      </button>
      <output className={`${s.value} t-title num`} aria-label={name}>
        {pad(text)}
      </output>
      <button type="button" className={s.step} onClick={down} aria-label={`${name} kamroq`}>
        <ChevronDown size={20} aria-hidden />
      </button>
    </div>
  )

  return (
    <div role="group" aria-label={label} className={s.field}>
      <span className="t-caption muted">{label}</span>
      <div className={s.row}>
        {column(
          'Soat',
          h,
          () => set(h + 1, m),
          () => set(h - 1, m),
        )}
        <span className="t-title" aria-hidden>
          :
        </span>
        {column(
          'Daqiqa',
          m,
          () => set(h, m + STEP),
          () => set(h, m - STEP),
        )}
      </div>
    </div>
  )
}
