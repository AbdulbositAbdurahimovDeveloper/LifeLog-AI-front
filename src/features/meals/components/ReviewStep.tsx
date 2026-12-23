// Created by: Abdulbosit
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { previewUrl } from '@/shared/lib/preview'
import { formatKcal, MEAL_TYPE_LABEL } from '@/shared/lib/format'
import type { MealType } from '@/shared/api/types'
import { MacroRow } from '@/features/day/components/MacroRow'
import { Button, Chip, Input } from '@/shared/ui'
import type { Meal } from '../api'
import type { MealFlow } from '../useMealFlow'
import { ItemRow } from './ItemRow'
import s from './ReviewStep.module.css'

export function ReviewStep({ meal, flow, photo }: { meal: Meal; flow: MealFlow; photo?: File }) {
  const [extra, setExtra] = useState('')
  const types = Object.keys(MEAL_TYPE_LABEL) as MealType[]

  return (
    <div className="stack-sm">
      {photo && (
        <div className={s.hero}>
          <img src={previewUrl(photo)} alt="" className={s.photo} />
          <div className={s.overlay}>
            <p className={`${s.kcal} num`}>{formatKcal(meal.totals.kcal)} kcal</p>
            <p className={s.sub}>
              <Pencil size={13} aria-hidden /> Nom yoki grammni bosib o'zgartiring
            </p>
          </div>
        </div>
      )}
      {flow.total > 1 && (
        <p className="t-caption muted center-text">
          {flow.position} / {flow.total} ovqat
        </p>
      )}
      <div className="cluster">
        {types.map((t) => (
          <Chip
            key={t}
            selected={meal.mealType === t}
            disabled={flow.busy}
            onClick={() => void flow.setType(t)}
          >
            {MEAL_TYPE_LABEL[t]}
          </Chip>
        ))}
      </div>
      {!photo && (
        <p className={`${s.hint} t-caption muted`}>
          <Pencil size={14} aria-hidden /> Nom yoki grammni bosib o'zgartirishingiz mumkin
        </p>
      )}
      <div className="stack-xs">
        {meal.items.map((it) => (
          <ItemRow
            key={`${it.position}-${it.name}-${it.grams}`}
            item={it}
            flow={flow}
            canRemove={meal.items.length > 1}
          />
        ))}
      </div>
      <form
        className="stack-xs"
        onSubmit={(e) => {
          e.preventDefault()
          if (!extra.trim()) return
          void flow.addItem(extra.trim()).then((ok) => ok && setExtra(''))
        }}
      >
        <Input
          label="Taom qo'shish"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="yana bir banan"
        />
        <Button type="submit" variant="secondary" disabled={!extra.trim()} loading={flow.busy}>
          Qo'shish
        </Button>
      </form>
      <p className="t-tagline center-text num">Jami {formatKcal(meal.totals.kcal)} kcal</p>
      <MacroRow totals={meal.totals} />
      {flow.error && (
        <p role="alert" className="t-caption error-text center-text">
          {flow.error}
        </p>
      )}
      <Button block loading={flow.busy} onClick={() => void flow.confirm()}>
        Yedim
      </Button>
      <Button variant="danger" disabled={flow.busy} onClick={() => void flow.cancel()}>
        Bekor qilish
      </Button>
    </div>
  )
}
