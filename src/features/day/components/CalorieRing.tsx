// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { formatKcal } from '@/shared/lib/format'
import { Ring } from '@/shared/ui'
import type { DaySummary } from '../api'

export function CalorieRing({ summary }: { summary: DaySummary }) {
  const { totals, target } = summary
  return (
    <div className="stack-xs center-text">
      <Ring value={totals.kcal} max={target}>
        <b className={`t-number-xl ${target && totals.kcal > target ? 'error-text' : ''}`}>
          {formatKcal(totals.kcal)}
        </b>
        <span className="t-footnote muted">
          {target ? `${formatKcal(target)} kcal dan` : 'kcal'}
        </span>
      </Ring>
      {target === null && (
        <Link to="/profile" className="t-caption link-text">
          Kunlik normani hisoblash ›
        </Link>
      )}
    </div>
  )
}
