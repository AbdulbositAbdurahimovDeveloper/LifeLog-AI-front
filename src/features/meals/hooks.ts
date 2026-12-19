// Created by: Abdulbosit
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MealType } from '@/shared/api/types'
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { mealApi, type Meal } from './api'

export const useMeal = (id: number | null) =>
  useQuery({
    queryKey: ['meals', id],
    queryFn: () => mealApi.get(id as number),
    enabled: id !== null,
  })

export const useMealPhotos = (id: number | null) =>
  useQuery({
    queryKey: ['meals', id, 'photos'],
    queryFn: () => mealApi.photos(id as number),
    enabled: id !== null,
    staleTime: 5 * 60_000, // havola 10 daqiqa amal qiladi
  })

export function useCancelMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => mealApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['days'] }),
  })
}

export function useSetMealType() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, type }: { id: number; type: MealType }) => mealApi.setType(id, type),
    onSuccess: (meal) => {
      qc.setQueryData(['meals', meal.id], meal)
      return qc.invalidateQueries({ queryKey: ['days'] })
    },
  })
}

/** Saqlangan ovqatning taomlarini tahrirlash: gramm, nom, o'chirish, qo'shish. */
export function useEditMeal(id: number) {
  const qc = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<Meal>) => {
    setBusy(true)
    setError(null)
    try {
      const meal = await fn()
      qc.setQueryData(['meals', id], meal)
      await qc.invalidateQueries({ queryKey: ['days'] })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return {
    busy,
    error,
    correctGrams: (position: number, grams: number) =>
      run(() => mealApi.correctGrams(id, position, grams)),
    rename: (position: number, name: string) => run(() => mealApi.rename(id, position, name)),
    removeItem: (position: number) => run(() => mealApi.removeItem(id, position)),
    addItem: (text: string) => run(() => mealApi.addItem(id, text)),
  }
}
