// Created by: Abdulbosit
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { formatKcal } from '@/shared/lib/format'
import type { MealItem } from '../api'
import type { MealFlow } from '../useMealFlow'

/** ItemRow'ga kerak bo'ladigan amallar: AI qoralamasi ham, saqlangan ovqat ham shuni beradi. */
export type ItemActions = Pick<MealFlow, 'busy' | 'correctGrams' | 'rename' | 'removeItem'>
import s from './ItemRow.module.css'

export function ItemRow({
  item,
  flow,
  canRemove,
}: {
  item: MealItem
  flow: ItemActions
  canRemove: boolean
}) {
  const [grams, setGrams] = useState(String(item.grams))
  const [name, setName] = useState(item.name)

  // Saqlanmagan qiymat saqlangandek ko'rinmasin: xatoda eskisi qaytadi
  const commitGrams = () => {
    const n = Number(grams.replace(',', '.'))
    if (!Number.isFinite(n) || n < 1 || n > 5000) return setGrams(String(item.grams))
    if (n !== item.grams)
      void flow.correctGrams(item.position, n).then((ok) => ok || setGrams(String(item.grams)))
  }
  const commitName = () => {
    const v = name.trim()
    if (!v) return setName(item.name)
    if (v !== item.name) void flow.rename(item.position, v).then((ok) => ok || setName(item.name))
  }

  return (
    <div className={s.row}>
      <input
        className={`${s.name} t-headline`}
        aria-label="Taom nomi"
        value={name}
        disabled={flow.busy}
        onChange={(e) => setName(e.target.value)}
        onBlur={commitName}
      />
      <div className={s.meta}>
        <input
          className={`${s.grams} num`}
          aria-label="Gramm"
          inputMode="decimal"
          value={grams}
          disabled={flow.busy}
          onChange={(e) => setGrams(e.target.value)}
          onBlur={commitGrams}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <span className="t-caption muted">g</span>
        <span className={`${s.kcal} num`}>{formatKcal(item.kcal)} kcal</span>
        {canRemove && (
          <button
            type="button"
            className={s.remove}
            aria-label={`${item.name} ni o'chirish`}
            disabled={flow.busy}
            onClick={() => void flow.removeItem(item.position)}
          >
            <Trash2 size={18} aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}
