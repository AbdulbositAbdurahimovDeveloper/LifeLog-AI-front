// Created by: Abdulbosit
import { formatGrams } from '@/shared/lib/format'
import type { Totals } from '@/shared/api/types'
import s from './MacroRow.module.css'

export function MacroRow({ totals }: { totals: Totals }) {
  const items = [
    ['Oqsil', totals.protein],
    ["Yog'", totals.fat],
    ['Uglevod', totals.carbs],
  ] as const
  return (
    <div className={s.row}>
      {items.map(([label, value]) => (
        <div key={label} className={s.cell}>
          <b className="t-subhead num">{formatGrams(value)}</b>
          <span className="t-footnote muted">{label}</span>
        </div>
      ))}
    </div>
  )
}
