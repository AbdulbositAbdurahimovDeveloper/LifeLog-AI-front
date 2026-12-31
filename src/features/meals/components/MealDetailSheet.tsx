// Created by: Abdulbosit
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { MacroRow } from '@/features/day/components/MacroRow'
import { errorMessage } from '@/shared/api/errors'
import { formatGrams, formatKcal, MEAL_TYPE_LABEL, mealTypeLabel } from '@/shared/lib/format'
import type { MealType } from '@/shared/api/types'
import { Button, Card, Chip, Input, ListRow, Sheet, Skeleton } from '@/shared/ui'
import { useCancelMeal, useMeal, useEditMeal, useMealPhotos, useSetMealType } from '../hooks'
import { ItemRow } from './ItemRow'
import { QuestionStep } from './QuestionStep'
import s from './MealDetailSheet.module.css'

type Props = { mealId: number | null; onClose: () => void }

export function MealDetailSheet({ mealId, onClose }: Props) {
  const { data: meal, error } = useMeal(mealId)
  const { data: photos } = useMealPhotos(mealId)
  const cancel = useCancelMeal()
  const setType = useSetMealType()
  const edit = useEditMeal(mealId ?? 0)
  const [extra, setExtra] = useState('')
  const [sure, setSure] = useState(false)
  const question = meal?.status === 'SAVED' && edit.asking ? meal.currentQuestion : null

  const close = () => {
    setSure(false)
    setExtra('')
    edit.reset()
    cancel.reset()
    onClose()
  }

  return (
    <Sheet
      open={mealId !== null}
      onOpenChange={(o) => !o && close()}
      title={meal ? mealTypeLabel(meal.mealType) : 'Ovqat'}
    >
      {error && (
        <p role="alert" className="error-text center-text">
          {errorMessage(error)}
        </p>
      )}
      {!meal && !error && <Skeleton height={120} />}
      {meal && (
        <>
          {photos && photos.length > 0 && (
            <div className={s.hero}>
              <div className={s.photos}>
                {photos.map((p) => (
                  <img key={p.url} src={p.url} alt="Ovqat rasmi" className={s.photo} />
                ))}
              </div>
              <div className={s.overlay}>
                <p className={`${s.kcal} num`}>{formatKcal(meal.totals.kcal)} kcal</p>
                {meal.status === 'SAVED' && (
                  <p className={s.sub}>
                    <Pencil size={13} aria-hidden /> Nom yoki grammni bosib o'zgartiring
                  </p>
                )}
              </div>
            </div>
          )}
          {meal.status === 'SAVED' && (
            <div className="stack-xs">
              <p className="t-caption muted">Ovqat turi</p>
              <div className="cluster">
                {(Object.keys(MEAL_TYPE_LABEL) as MealType[]).map((t) => (
                  <Chip
                    key={t}
                    selected={meal.mealType === t}
                    disabled={setType.isPending}
                    onClick={() => meal.mealType !== t && setType.mutate({ id: meal.id, type: t })}
                  >
                    {MEAL_TYPE_LABEL[t]}
                  </Chip>
                ))}
              </div>
              {setType.error && (
                <p role="alert" className="t-caption error-text">
                  {errorMessage(setType.error)}
                </p>
              )}
            </div>
          )}
          <div className="stack-xs">
            {meal.status === 'SAVED'
              ? meal.items.map((it) => (
                  <ItemRow
                    key={`${it.position}-${it.name}-${it.grams}`}
                    item={it}
                    flow={edit}
                    canRemove={meal.items.length > 1}
                  />
                ))
              : meal.items.map((it) => (
                  <ListRow
                    key={it.position}
                    title={it.name}
                    subtitle={formatGrams(it.grams)}
                    trailing={`${formatKcal(it.kcal)} kcal`}
                  />
                ))}
          </div>
          {question && (
            <Card>
              <QuestionStep key={question.key} meal={meal} flow={edit} />
            </Card>
          )}
          {meal.status === 'SAVED' && (
            <form
              className="stack-xs"
              onSubmit={(e) => {
                e.preventDefault()
                if (!extra.trim()) return
                void edit.addItem(extra.trim()).then((ok) => ok && setExtra(''))
              }}
            >
              <Input
                label="Taom qo'shish"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder="yana bir banan"
              />
              <Button
                type="submit"
                variant="secondary"
                disabled={!extra.trim()}
                loading={edit.busy}
              >
                Qo'shish
              </Button>
            </form>
          )}
          {edit.error && !question && (
            <p role="alert" className="t-caption error-text center-text">
              {edit.error}
            </p>
          )}
          <p className="t-tagline center-text num">Jami {formatKcal(meal.totals.kcal)} kcal</p>
          <MacroRow totals={meal.totals} />
          {cancel.error && (
            <p role="alert" className="t-caption error-text center-text">
              {errorMessage(cancel.error)}
            </p>
          )}
          {meal.status === 'SAVED' &&
            (sure ? (
              <div className="stack-xs">
                <p className="t-caption center-text">
                  Ovqat tarixdan va kun hisobidan o'chadi. Uni qaytarib bo'lmaydi.
                </p>
                <Button
                  variant="danger"
                  loading={cancel.isPending}
                  onClick={() => cancel.mutate(meal.id, { onSuccess: close })}
                >
                  Ha, o'chirilsin
                </Button>
                <Button
                  variant="secondary"
                  disabled={cancel.isPending}
                  onClick={() => setSure(false)}
                >
                  Yo'q, qolsin
                </Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setSure(true)}>
                Ovqatni o'chirish
              </Button>
            ))}
        </>
      )}
    </Sheet>
  )
}
