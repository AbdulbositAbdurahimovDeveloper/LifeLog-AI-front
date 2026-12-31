// Created by: Abdulbosit
import { AndroidPromo } from '@/features/android/AndroidPromo'
import { CalorieRing } from '@/features/day/components/CalorieRing'
import { MacroRow } from '@/features/day/components/MacroRow'
import { MealList } from '@/features/day/components/MealList'
import { useToday } from '@/features/day'
import { PushPrompt } from '@/features/push/components/PushPrompt'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

export function TodayPage() {
  const { data, error, refetch } = useToday()
  const summary = data?.summary

  return (
    <>
      <PageHeader title="Bugun" />
      <AndroidPromo />
      <PushPrompt />
      {error && (
        <EmptyState
          title={errorMessage(error)}
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              Qayta urinish
            </Button>
          }
        />
      )}
      {!summary && !error && (
        <div className="stack-sm">
          <Skeleton height={300} />
          <Skeleton height={64} />
        </div>
      )}
      {summary && (
        <div className="split">
          <Card className="stack">
            <CalorieRing summary={summary} />
            <MacroRow totals={summary.totals} />
          </Card>
          {summary.meals.length === 0 ? (
            <EmptyState title="Hali ovqat yo'q. Birinchisini qo'shing." />
          ) : (
            <MealList meals={summary.meals} />
          )}
        </div>
      )}
    </>
  )
}
