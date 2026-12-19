// Created by: Abdulbosit
import { api } from '@/shared/api/client'

export type WeightPoint = { date: string; kg: number }
export type LogResult = {
  current: number
  changeSinceFirst: number | null
  changeSince7Days: number | null
  newTarget: number | null
}

export const weightApi = {
  history: (days: number) => api<WeightPoint[]>(`/weight?days=${days}`),
  log: (kg: number) => api<LogResult>('/weight', { method: 'POST', json: { kg } }),
}
