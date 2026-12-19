// Created by: Abdulbosit
import { api } from '@/shared/api/client'
import type { MealType, Totals } from '@/shared/api/types'

export type MealRow = { mealId: number; type: MealType; kcal: number; title?: string | null }

export type DaySummary = {
  date: string
  kcalByType: Partial<Record<MealType, number>>
  totals: Totals
  target: number | null
  goal: string | null
  meals: MealRow[]
}

export type DayResponse = {
  summary: DaySummary
  previousDate: string | null
  nextDate: string | null
}

export const dayApi = {
  today: () => api<DayResponse>('/days/today'),
  day: (date: string) => api<DayResponse>(`/days/${date}`),
  week: (end?: string) => api<DaySummary[]>(`/days/week${end ? `?end=${end}` : ''}`),
}
