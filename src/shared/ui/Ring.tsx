// Created by: Abdulbosit
import type { ReactNode } from 'react'
import s from './Ring.module.css'

type Props = { value: number; max: number | null; size?: number; children?: ReactNode }

const STROKE = 14

export function Ring({ value, max, size = 170, children }: Props) {
  const r = (size - STROKE) / 2
  const c = 2 * Math.PI * r
  const ratio = max && max > 0 ? Math.min(value / max, 1) : 0
  const over = !!max && value > max
  return (
    <div className={s.ring} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={s.svg} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} className={s.track} strokeWidth={STROKE} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className={`${s.bar} ${over ? s.over : ''}`}
          strokeWidth={STROKE}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
        />
      </svg>
      <div className={s.center}>{children}</div>
    </div>
  )
}
