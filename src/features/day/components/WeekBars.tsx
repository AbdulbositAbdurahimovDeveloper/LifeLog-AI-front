// Created by: Abdulbosit
import { formatKcal, weekdayShort } from '@/shared/lib/format'
import type { DaySummary } from '../api'
import s from './WeekBars.module.css'

const W = 40
const H = 120

export function WeekBars({ days }: { days: DaySummary[] }) {
  const target = days.find((d) => d.target)?.target ?? null
  const max = Math.max(target ?? 0, ...days.map((d) => d.totals.kcal), 1)
  const y = (kcal: number) => H - (kcal / max) * H

  return (
    <svg
      className={s.svg}
      viewBox={`0 0 ${days.length * W} ${H + 22}`}
      role="img"
      aria-label="Haftalik kaloriya"
    >
      {target && (
        <line x1={0} x2={days.length * W} y1={y(target)} y2={y(target)} className={s.target} />
      )}
      {days.map((d, i) => (
        <g key={d.date}>
          <rect
            x={i * W + 8}
            y={y(d.totals.kcal)}
            width={W - 16}
            height={H - y(d.totals.kcal)}
            rx={6}
            className={s.bar}
          >
            <title>{`${d.date}: ${formatKcal(d.totals.kcal)} kcal`}</title>
          </rect>
          <text x={i * W + W / 2} y={H + 16} className={s.label}>
            {weekdayShort(d.date)}
          </text>
        </g>
      ))}
    </svg>
  )
}
