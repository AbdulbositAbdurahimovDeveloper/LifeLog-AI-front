// Created by: Abdulbosit
import { formatKcal, mealTypeLabel } from '@/shared/lib/format'
import { ListRow } from '@/shared/ui'
import type { MealRow } from '../api'

type Props = { meals: MealRow[]; onOpen?: (id: number) => void }

export function MealList({ meals, onOpen }: Props) {
  return (
    <div className="stack-xs">
      {meals.map((m) => (
        <ListRow
          key={m.mealId}
          subtitle={mealTypeLabel(m.type)}
          title={m.title || mealTypeLabel(m.type)}
          trailing={`${formatKcal(m.kcal)} kcal`}
          onClick={onOpen ? () => onOpen(m.mealId) : undefined}
        />
      ))}
    </div>
  )
}
