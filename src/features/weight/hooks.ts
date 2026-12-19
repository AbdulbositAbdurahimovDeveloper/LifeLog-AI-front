// Created by: Abdulbosit
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { weightApi, type WeightPoint } from './api'

export const useWeightHistory = (days = 90) =>
  useQuery({ queryKey: ['weight', days], queryFn: () => weightApi.history(days) })

export function useLogWeight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (kg: number) => weightApi.log(kg),
    onSuccess: () =>
      Promise.all(
        ['weight', 'profile', 'days'].map((k) => qc.invalidateQueries({ queryKey: [k] })),
      ),
  })
}

/** Bir kunda bir nechta o'lchov bo'lsa, har kunning oxirgisi olinadi (eskisi birinchi). */
export function lastPerDay(points: WeightPoint[]): WeightPoint[] {
  const byDate = new Map<string, WeightPoint>()
  for (const p of points) byDate.set(p.date, p)
  return [...byDate.values()]
}
