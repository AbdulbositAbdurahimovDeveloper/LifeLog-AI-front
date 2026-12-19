// Created by: Abdulbosit
import { useState } from 'react'
import { CalorieRing } from '@/features/day/components/CalorieRing'
import { DayNav } from '@/features/day/components/DayNav'
import { MacroRow } from '@/features/day/components/MacroRow'
import { MealList } from '@/features/day/components/MealList'
import { WeekBars } from '@/features/day/components/WeekBars'
import { useDay, useWeek } from '@/features/day'
import { MealDetailSheet } from '@/features/meals'
import { errorMessage } from '@/shared/api/errors'
import { Card, Chip, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

function DaysTab() {
  const [date, setDate] = useState<string | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)
  const { data, error } = useDay(date)

  if (error) return <EmptyState title={errorMessage(error)} />
  if (!data) return <Skeleton height={300} />
  const { summary, previousDate, nextDate } = data

  return (
    <div className="stack-sm">
      <DayNav date={summary.date} previous={previousDate} next={nextDate} onChange={setDate} />
      <div className="split">
        <Card className="stack">
          <CalorieRing summary={summary} />
          <MacroRow totals={summary.totals} />
        </Card>
        {summary.meals.length === 0 ? (
          <EmptyState title="Bu kunda ovqat yo'q." />
        ) : (
          <MealList meals={summary.meals} onOpen={setOpenId} />
        )}
      </div>
      <MealDetailSheet mealId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}

function WeekTab() {
  const { data, error } = useWeek()
  if (error) return <EmptyState title={errorMessage(error)} />
  if (!data) return <Skeleton height={200} />
  return (
    <Card>
      <WeekBars days={data} />
    </Card>
  )
}

export function HistoryPage() {
  const [tab, setTab] = useState<'days' | 'week'>('days')
  return (
    <div className="stack-sm">
      <PageHeader title="Tarix" />
      <div className="cluster">
        <Chip selected={tab === 'days'} onClick={() => setTab('days')}>
          Kunlar
        </Chip>
        <Chip selected={tab === 'week'} onClick={() => setTab('week')}>
          Hafta
        </Chip>
      </div>
      {tab === 'days' ? <DaysTab /> : <WeekTab />}
    </div>
  )
}
